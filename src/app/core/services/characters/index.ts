import { CharactersService } from './characters-service';
import { CharactersServiceImpl } from './characters.service';

export { CharactersService } from './characters-service';
export type {
  Character,
  CharacterCustomField,
  CharacterCustomFieldType,
  CreateCharacterRequest,
  JsonValue,
  UpdateCharacterRequest,
} from './characters-service';

export function provideCharactersService() {
  return {
    provide: CharactersService,
    useClass: CharactersServiceImpl,
  };
}
