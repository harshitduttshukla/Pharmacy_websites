import "server-only";
import { cookies } from "next/headers";
import { dictionaries, LANG_COOKIE, normaliseLang, type Lang } from "./i18n";

export async function getLang(): Promise<Lang> {
  return normaliseLang((await cookies()).get(LANG_COOKIE)?.value);
}

export async function getDict() {
  const lang = await getLang();
  return { lang, t: dictionaries[lang] };
}
