import { BooksService } from './books-service';
import { BooksServiceImpl } from './books.service';

export { BooksService } from './books-service';
export type { Book, CreateBookRequest } from './books-service';

export function provideBooksService() {
  return {
    provide: BooksService,
    useClass: BooksServiceImpl,
  };
}
