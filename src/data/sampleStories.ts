import { StoryItem } from '../types/story';

export const LEGACY_SAMPLE_IDS = new Set([
  'sample-2016-04-09',
  'sample-2016-10-22',
  'sample-2017-03-18',
  'sample-2017-08-12',
  'sample-2018-05-26',
  'sample-2018-12-14',
  'sample-2020-04-05',
  'sample-2020-11-08',
  'sample-2022-07-19',
  'sample-2024-02-11',
  'sample-2024-05-04',
]);

export function resolvePhotoUrl(src: string): string {
  return src;
}

export const SAMPLE_STORIES: StoryItem[] = [];
