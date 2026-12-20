export interface MusicTrack {
  id: string;
  artist: string;
  title: string;
  src: string;
}

export const SPLASH_MUSIC_SRC = './assets/aistudio/splash_32a543c9.mp3';

export const MUSIC_TRACKS: readonly MusicTrack[] = [
  {
    id: 'close_your_eyes',
    artist: 'Panic',
    title: 'Close Your Eyes',
    src: './assets/aistudio/Panic_-_Close_Your_Eyes_3e22422d.mp3',
  },
  {
    id: 'from_the_underground',
    artist: 'Deadly Guns',
    title: 'From The Underground',
    src: './assets/aistudio/Deadly_Guns_-_From_The_Underground_7f6ace85.mp3',
  },
  {
    id: 'hardcore_bass',
    artist: 'D-Fence & Chaos Project',
    title: 'Hardcore Bass',
    src: './assets/aistudio/D-Fence___Chaos_Project_-_Hardcore_Bass_5bdd8e95.mp3',
  },
  {
    id: 'midnight_rain',
    artist: 'Miss K8',
    title: 'Midnight Rain',
    src: './assets/aistudio/Miss_K8_-_Midnight_Rain_436a9b34.mp3',
  },
  {
    id: 'take_me_away',
    artist: 'Rooler, Sickmode & Paul Elstak',
    title: 'Take Me Away',
    src: './assets/aistudio/Rooler___Sickmode___Paul_Elstak_-_Take_me_away_ddd78d49.mp3',
  },
  {
    id: 'i_call_tha_shots',
    artist: 'Tha Playah',
    title: 'I Call Tha Shots',
    src: './assets/aistudio/Tha_Playah_-_I_Call_Tha_Shots_c37255ea.mp3',
  },
  {
    id: 'hardcore_door_je_donder',
    artist: 'Tha Playah & Never Surrender',
    title: 'Hardcore Door Je Donder',
    src: './assets/aistudio/Tha_Playah___Never_Surrender_-_Hardcore_Door_Je_Donder_5b7ea5dc.mp3',
  },
  {
    id: 'swipe_the_funk',
    artist: 'Vieze Asbak & Mad Dog',
    title: 'Swipe The Funk',
    src: './assets/aistudio/Vieze_Asbak___Mad_Dog_-_Swipe_The_Funk_0cf99c78.mp3',
  },
];

export function getNextTrackIndex(currentIndex: number, total = MUSIC_TRACKS.length): number {
  if (total <= 0) return 0;
  return (currentIndex + 1) % total;
}
