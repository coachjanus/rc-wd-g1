import { HttpContextToken } from '@angular/common/http';

// За замовчуванням глобальні сповіщення про помилки увімкнені (false = показувати тост)
export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);