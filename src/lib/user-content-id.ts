/** Los ids que genera Firestore. Los de las jugadas del manual son palabras con guiones. */
export function isUserContentId(id: string) {
  return /^[A-Za-z0-9]{20}$/.test(id);
}
