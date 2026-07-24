export interface Comment {
  _id?: string;
  userId: string;
  username: string;
  text: string;
  date?: string;
}

export interface Place {
  _id?: string;
  name: string;
  description?: string;
  country?: string;
  region?: string;
  city?: string;
  address?: string;
  mapUrl?: string;
  category?: string;
  rating?: number;
  imageUrl: string;
  createdBy?: string;
  comments?: Comment[];
  createdAt?: string;
  updatedAt?: string;
}
