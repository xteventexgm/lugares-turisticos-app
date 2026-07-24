import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { Place } from '../models/place.model';

@Injectable({
  providedIn: 'root'
})
export class PlacesService {

  constructor(private api: ApiService) { }

  getPlaces(): Observable<Place[]> {
    return this.api.get<Place[]>('/places');
  }

  getPlaceById(id: string): Observable<Place> {
    return this.api.get<Place>(`/places/${id}`);
  }

  createPlace(placeData: { name: string, imageUrl: string }): Observable<Place> {
    return this.api.post<Place>('/places', placeData);
  }

  updatePlace(id: string, placeData: { name?: string, imageUrl?: string }): Observable<Place> {
    return this.api.put<Place>(`/places/${id}`, placeData);
  }

  deletePlace(id: string): Observable<any> {
    return this.api.delete<any>(`/places/${id}`);
  }

  addComment(placeId: string, text: string): Observable<Place> {
    return this.api.post<Place>(`/places/${placeId}/comments`, { text });
  }

  deleteComment(placeId: string, commentId: string): Observable<Place> {
    return this.api.delete<Place>(`/places/${placeId}/comments/${commentId}`);
  }
}
