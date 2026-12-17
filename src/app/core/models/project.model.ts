export interface Project {
  id: string;
  name: string;
  description: string | null;
  genre: string | null;
  createdAt: string;
  lastEditedAt: string;
}

export interface CreateProjectRequest {
  name: string;
  description: string | null;
  genre: string | null;
}

export interface UpdateProjectRequest {
  name: string;
  description: string | null;
  genre: string | null;
}
