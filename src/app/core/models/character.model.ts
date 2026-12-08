export type CharacterCustomFieldType =
  'text' | 'multilineText' | 'number' | 'date' | 'boolean' | 'select' | 'multiSelect';

export type JsonValue =
  null | boolean | number | string | readonly JsonValue[] | { readonly [key: string]: JsonValue };

export interface CharacterCustomField {
  key: string;
  label: string;
  type: CharacterCustomFieldType;
  value: JsonValue;
  order: number;
  description: string | null;
  options: readonly string[] | null;
}

export interface Character {
  id: string;
  projectId: string;
  firstName: string;
  lastName: string | null;
  nickname: string | null;
  age: number | null;
  gender: string | null;
  appearance: string | null;
  role: string | null;
  summary: string | null;
  motivation: string | null;
  goals: string | null;
  dreams: string | null;
  biography: string | null;
  customFields: {
    fields: readonly CharacterCustomField[];
  };
  createdAt: string;
  lastEditedAt: string;
}

export type CharacterRelationStatus = 'planned' | 'active' | 'ended';

export interface CharacterRelation {
  id: string;
  sourceCharacterId: string;
  targetCharacterId: string;
  label: string;
  reverseLabel: string | null;
  description: string | null;
  status: CharacterRelationStatus;
  createdAt: string;
  lastEditedAt: string;
}

export interface CreateCharacterRelationRequest {
  relatedCharacterId: string;
  label: string;
  reverseLabel: string | null;
  description: string | null;
  status: CharacterRelationStatus;
}

export interface UpdateCharacterRelationRequest {
  label: string;
  reverseLabel: string | null;
  description: string | null;
  status: CharacterRelationStatus;
}

export interface CreateCharacterRequest {
  firstName: string;
  lastName: string | null;
  nickname: string | null;
  age: number | null;
  gender: string | null;
  appearance: string | null;
  role: string | null;
  summary: string | null;
  motivation: string | null;
  goals: string | null;
  dreams: string | null;
  biography: string | null;
  customFields: {
    fields: readonly CharacterCustomField[];
  };
}

export type UpdateCharacterRequest = CreateCharacterRequest;
