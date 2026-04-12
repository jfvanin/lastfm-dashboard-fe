import type { TopAlbumsResponse, TopTracksResponse } from '@/api/lastFmApi';
import type { Top5Statistics } from '@/api/api';

export interface DashboardState {
    years: number[];
    selectedYear: number;
    loading: boolean;
    topAlbums: TopAlbumsResponse;
    topTracks: TopTracksResponse;
    listTop5: Top5Statistics;
}

export type ChartType = 'decades' | 'origin' | 'tags';
export type ViewMode = 'full' | 'single';
