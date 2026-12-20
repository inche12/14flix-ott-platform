import { ContentItem } from '../types/content';
import { INITIAL_RUNTIME_ENV } from '../config/runtimeEnv';

const TMDB_API_ORIGIN = ['https://', 'api.themoviedb.org', '/3'].join('');
const TMDB_IMG_ORIGIN = ['https://', 'image.tmdb.org', '/t/p'].join('');

const GENRE_MAP: Record<number, string> = {
  12: '어드벤처',
  14: '판타지',
  16: '애니메이션',
  18: '드라마',
  27: '호러',
  28: '액션',
  35: '코미디',
  36: '역사',
  53: '스릴러',
  80: '범죄',
  99: '다큐멘터리',
  878: 'SF',
  9648: '미스터리',
  10749: '로맨스',
  10751: '가족',
  10759: '액션 · 어드벤처',
  10765: 'SF · 판타지',
};

interface TmdbRawItem {
  id: number;
  media_type?: 'movie' | 'tv' | 'person';
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  backdrop_path?: string | null;
  poster_path?: string | null;
  genre_ids?: number[];
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  original_language?: string;
}

interface TmdbVideoResult {
  key: string;
  site: string;
  type: string;
  official?: boolean;
}

async function tmdbFetch<T>(path: string, apiKeyOrToken: string): Promise<T> {
  const token = apiKeyOrToken.trim();
  const isBearer = token.startsWith('eyJ') || token.length > 50;
  const separator = path.includes('?') ? '&' : '?';
  const url = isBearer
    ? `${TMDB_API_ORIGIN}${path}`
    : `${TMDB_API_ORIGIN}${path}${separator}api_key=${encodeURIComponent(token)}`;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (isBearer) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { headers });
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('TMDB API 키(또는 Read Access Token)가 올바르지 않습니다.');
    }
    throw new Error(`TMDB 요청 실패 (HTTP ${res.status})`);
  }
  return (await res.json()) as T;
}

function mapTmdbItem(
  raw: TmdbRawItem,
  fallbackType: 'movie' | 'series',
  tag: string,
  extraGenre?: string,
  top10Rank?: number
): ContentItem | null {
  if (raw.media_type === 'person') return null;
  if (!raw.backdrop_path && !raw.poster_path) return null;

  const isMovie = raw.media_type ? raw.media_type === 'movie' : fallbackType === 'movie';
  const title = raw.title || raw.name || raw.original_title || raw.original_name || '제목 없음';
  const dateStr = raw.release_date || raw.first_air_date || '2026';
  const year = Number(dateStr.slice(0, 4)) || 2026;
  const genres = (raw.genre_ids || [])
    .map((gid) => GENRE_MAP[gid])
    .filter((g): g is string => Boolean(g));

  if (extraGenre && !genres.includes(extraGenre)) {
    genres.push(extraGenre);
  }
  if (raw.original_language === 'ko' && !genres.includes('한국 시리즈') && !isMovie) {
    genres.push('한국 시리즈');
  }
  if (raw.original_language === 'ko' && !genres.includes('한국 영화') && isMovie) {
    genres.push('한국 영화');
  }
  if (genres.length === 0) {
    genres.push(isMovie ? '영화' : '시리즈');
  }

  const score = raw.vote_average ? `★ ${raw.vote_average.toFixed(1)}` : 'HD';
  const backdropUrl = raw.backdrop_path
    ? `${TMDB_IMG_ORIGIN}/w1280${raw.backdrop_path}`
    : `${TMDB_IMG_ORIGIN}/w780${raw.poster_path}`;
  const posterUrl = raw.poster_path
    ? `${TMDB_IMG_ORIGIN}/w500${raw.poster_path}`
    : backdropUrl;

  return {
    id: `tmdb-${isMovie ? 'm' : 't'}-${raw.id}`,
    title,
    subtitle: `${isMovie ? '최신 영화' : '인기 시리즈'} · TMDB ${score}`,
    description:
      raw.overview?.trim() ||
      `${title} — TMDB 실시간 메타데이터로 불러온 콘텐츠입니다. 재생 시 14FLIX HLS ABR 플레이어와 QoE 수집기가 동작합니다.`,
    type: isMovie ? 'movie' : 'series',
    genres,
    year,
    durationSec: isMovie ? 7200 : 3000,
    durationLabel: isMovie ? `${year} · 영화` : `${year} · 시리즈`,
    rating: score,
    maxQuality: '1080p',
    hlsUrl: `${INITIAL_RUNTIME_ENV.mediaOriginUrl}/demo-vod/master.m3u8`,
    backdropUrl,
    posterUrl,
    posterGradient: ['#1f1f1f', '#141414', '#0a0a0a'],
    accentColor: '#E50914',
    tag,
    isTop10: Boolean(top10Rank),
    top10Rank,
    licenseNote: 'Metadata & Artwork via TMDB API (Non-Commercial Educational Demo)',
  };
}

export async function fetchTmdbCatalog(apiKeyOrToken: string): Promise<ContentItem[]> {
  const [
    trending,
    nowPlaying,
    blockbusterMovies,
    familyMovies,
    horrorMovies,
    indieDramaMovies,
    usExcitingMovies,
    animeTv,
    koreanTv,
    varietyTv,
  ] = await Promise.all([
    tmdbFetch<{ results: TmdbRawItem[] }>('/trending/all/week?language=ko-KR', apiKeyOrToken),
    tmdbFetch<{ results: TmdbRawItem[] }>(
      '/movie/now_playing?language=ko-KR&region=KR',
      apiKeyOrToken
    ),
    tmdbFetch<{ results: TmdbRawItem[] }>(
      '/discover/movie?with_genres=28,12&sort_by=popularity.desc&language=ko-KR',
      apiKeyOrToken
    ),
    tmdbFetch<{ results: TmdbRawItem[] }>(
      '/discover/movie?with_genres=10751,16&sort_by=popularity.desc&language=ko-KR',
      apiKeyOrToken
    ),
    tmdbFetch<{ results: TmdbRawItem[] }>(
      '/discover/movie?with_genres=27&sort_by=popularity.desc&language=ko-KR',
      apiKeyOrToken
    ),
    tmdbFetch<{ results: TmdbRawItem[] }>(
      '/discover/movie?with_genres=18&vote_count.gte=400&sort_by=vote_average.desc&language=ko-KR',
      apiKeyOrToken
    ),
    tmdbFetch<{ results: TmdbRawItem[] }>(
      '/discover/movie?with_original_language=en&with_genres=28|53&page=2&sort_by=popularity.desc&language=ko-KR',
      apiKeyOrToken
    ),
    tmdbFetch<{ results: TmdbRawItem[] }>(
      '/discover/tv?with_genres=16&sort_by=popularity.desc&language=ko-KR',
      apiKeyOrToken
    ),
    tmdbFetch<{ results: TmdbRawItem[] }>(
      '/discover/tv?with_original_language=ko&sort_by=popularity.desc&language=ko-KR',
      apiKeyOrToken
    ),
    tmdbFetch<{ results: TmdbRawItem[] }>(
      '/discover/tv?with_genres=10764|35&sort_by=popularity.desc&language=ko-KR',
      apiKeyOrToken
    ),
  ]);

  const map = new Map<string, ContentItem>();

  const upsert = (item: ContentItem | null, extraGenre?: string) => {
    if (!item) return;
    const existing = map.get(item.id);
    if (existing) {
      if (extraGenre && !existing.genres.includes(extraGenre)) {
        existing.genres.push(extraGenre);
      }
      return;
    }
    map.set(item.id, item);
  };

  let rank = 1;
  for (const raw of trending.results || []) {
    if (rank > 10) break;
    const item = mapTmdbItem(raw, 'movie', `TOP ${rank}`, undefined, rank);
    if (item && !map.has(item.id)) {
      map.set(item.id, item);
      rank += 1;
    }
  }

  for (const raw of (nowPlaying.results || []).slice(0, 14)) {
    upsert(mapTmdbItem(raw, 'movie', '최신 개봉', '최신 영화'), '최신 영화');
  }
  for (const raw of (blockbusterMovies.results || []).slice(0, 14)) {
    upsert(mapTmdbItem(raw, 'movie', '블록버스터', '블록버스터'), '블록버스터');
  }
  for (const raw of (familyMovies.results || []).slice(0, 14)) {
    upsert(mapTmdbItem(raw, 'movie', '가족 영화', '가족'), '가족');
  }
  for (const raw of (horrorMovies.results || []).slice(0, 12)) {
    upsert(mapTmdbItem(raw, 'movie', '호러 · 스릴러', '호러'), '호러');
  }
  for (const raw of (indieDramaMovies.results || []).slice(0, 12)) {
    upsert(mapTmdbItem(raw, 'movie', '인디 · 명작', '인디'), '인디');
  }
  for (const raw of (usExcitingMovies.results || []).slice(0, 14)) {
    upsert(mapTmdbItem(raw, 'movie', '미국 영화', '미국 영화'), '미국 영화');
  }
  for (const raw of (animeTv.results || []).slice(0, 14)) {
    upsert(mapTmdbItem(raw, 'series', '인기 애니', '애니메이션'), '애니메이션');
  }
  for (const raw of (koreanTv.results || []).slice(0, 12)) {
    upsert(mapTmdbItem(raw, 'series', '한국 시리즈', '한국 시리즈'), '한국 시리즈');
  }
  for (const raw of (varietyTv.results || []).slice(0, 12)) {
    upsert(mapTmdbItem(raw, 'series', '예능 · 코미디', '예능'), '예능');
  }

  return Array.from(map.values());
}

function pickBestTrailer(videos: TmdbVideoResult[]): string | null {
  const yt = videos.filter((v) => v.site === 'YouTube' && v.key);
  if (yt.length === 0) return null;
  const officialTrailer = yt.find((v) => v.type === 'Trailer' && v.official);
  if (officialTrailer) return officialTrailer.key;
  const anyTrailer = yt.find((v) => v.type === 'Trailer');
  if (anyTrailer) return anyTrailer.key;
  const teaser = yt.find((v) => v.type === 'Teaser');
  if (teaser) return teaser.key;
  return yt[0].key;
}

export async function fetchTmdbTrailerKey(
  contentId: string,
  apiKeyOrToken: string
): Promise<string | null> {
  if (!apiKeyOrToken.trim()) return null;
  const match = /^tmdb-(m|t)-(\d+)$/.exec(contentId);
  if (!match) return null;

  const mediaType = match[1] === 'm' ? 'movie' : 'tv';
  const tmdbId = match[2];

  try {
    const ko = await tmdbFetch<{ results: TmdbVideoResult[] }>(
      `/${mediaType}/${tmdbId}/videos?language=ko-KR`,
      apiKeyOrToken
    );
    const koKey = pickBestTrailer(ko.results || []);
    if (koKey) return koKey;

    const en = await tmdbFetch<{ results: TmdbVideoResult[] }>(
      `/${mediaType}/${tmdbId}/videos?language=en-US`,
      apiKeyOrToken
    );
    return pickBestTrailer(en.results || []);
  } catch {
    return null;
  }
}
