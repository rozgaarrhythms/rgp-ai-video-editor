/**
 * B-roll placements for the GGN yap.
 *
 * The audio never stops. On each window the picture cuts to the clip and the
 * speaker's voice keeps running underneath, then it cuts back to his face.
 * Hard cuts both ways, matching every other join in the format.
 *
 * Budget: the YAP guide puts the face at roughly 70% of runtime, because the
 * moment footage outweighs face it stops being a yap and becomes a travel vlog.
 * 31.4s over a 99.1s film is 31.7%, which sits just inside that.
 *
 * `orient` decides framing. Vertical clips fill the frame. Horizontal clips are
 * centred at full width and letterboxed on black, never cropped to 9:16, which
 * also drops the caption onto black and makes it easier to read.
 */
export type Broll = {
  file: string;
  start: number;
  dur: number;
  orient: 'V' | 'H';
  over: string;
};

export const BROLL: Broll[] = [
  { file: '02_restaurant-dinner-crowd.mp4', start: 5.0,  dur: 1.9, orient: 'H', over: 'one dinner, two dinner' },
  { file: '03_gurgaon-dlf-cyberhub.mp4',    start: 9.0,  dur: 2.1, orient: 'V', over: 'not a sad city' },
  { file: '04_wineshop-aisle.mp4',          start: 11.9, dur: 2.9, orient: 'V', over: 'decorated like malls' },
  { file: '05_wineshop-wide-floor.mp4',     start: 16.2, dur: 2.9, orient: 'V', over: 'three story malls' },
  { file: '06_karims-shopfront.mp4',        start: 34.6, dur: 2.3, orient: 'H', over: 'Purani Dilli, Jama Masjid' },
  { file: '07_karims-nihari-kulcha.mp4',    start: 37.7, dur: 2.6, orient: 'V', over: 'nihari kulcha, delicious' },
  { file: '08_nightclub-crowd.mp4',         start: 48.2, dur: 2.4, orient: 'V', over: 'party, clubbing' },
  { file: '09_club-selfie-friends.mp4',     start: 53.3, dur: 1.7, orient: 'V', over: 'Friday night gets good' },
  { file: '10_night-drive-to-mussoorie.mp4',start: 55.9, dur: 2.3, orient: 'V', over: 'driving around midnight' },
  { file: '11_hotel-room-reveal.mp4',       start: 63.8, dur: 2.4, orient: 'V', over: 'sleep like a baby' },
  { file: '12_mussoorie-fog-street.mp4',    start: 66.9, dur: 2.7, orient: 'H', over: 'the weather is really good' },
  { file: '13_mussoorie-mall-road.mp4',     start: 83.0, dur: 2.7, orient: 'H', over: 'off season, not crowded' },
  { file: '01_office-team-meeting.mp4',     start: 91.6, dur: 1.9, orient: 'H', over: "on your company's money" },
  { file: '14_wineshop-shelves-callback.mp4', start: 95.4, dur: 1.6, orient: 'V', over: 'check out these wine shops' },
];

/** Quiet enough to read as an edit, not an effect. */
export const SHUTTER_VOLUME = 0.22;
