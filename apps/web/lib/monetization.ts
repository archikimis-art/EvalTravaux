/** En dessous de ce nombre d'artisans publiés, particuliers et artisans ne paient pas. */
export const FREE_UNTIL_LISTED_ARTISANS = 200;

export function isFreePhase(listedArtisans: number): boolean {
  return listedArtisans < FREE_UNTIL_LISTED_ARTISANS;
}
