export interface StoryItem {
  id: string;
  date: string; // YYYY-MM-DD
  content: string;
  photos: string[];
  location?: string;
  createdAt: string;
}

export interface RandomPhotoTile {
  id: string;
  photoUrl: string;
  story: StoryItem;
  photoIndex: number;
}

export interface YearPastelStyle {
  bg: string;
  text: string;
  border: string;
  name: string;
}
