
export type Language = 'TR' | 'EN';

export type GuitarType = 'Stratocaster' | 'Les Paul' | 'Telecaster' | 'SG' | 'Superstrat' | 'Hollowbody' | 'Explorer' | 'V-Shape' | 'Diğer' | 'Other';
export type PickupType = 'Single Coil' | 'Humbucker' | 'P90' | 'Aktif' | 'Active';
export type AmpModel = 'Marshall JCM800' | 'Fender Twin Reverb' | 'Vox AC30' | 'Mesa Boogie Dual Rectifier' | 'Boss Katana' | 'Orange Rockerverb' | 'Diğer' | 'Other';
export type OutputType = 'Gerçek Amfi' | 'Ses Kartı (Plugin)' | 'Kulaklık' | 'Real Amp' | 'Interface' | 'Headphones';
export type PedalType = 'Wah' | 'Compressor' | 'Overdrive' | 'Distortion' | 'Fuzz' | 'Noise Gate' | 'EQ' | 'Chorus' | 'Flanger' | 'Phaser' | 'Tremolo' | 'Delay' | 'Reverb';
export type SongSection = 'Tamamı' | 'Intro' | 'Ritim' | 'Solo' | 'Full Song' | 'Rhythm';

export interface GearProfile {
  guitar: GuitarType;
  pickups: PickupType;
  amp: AmpModel;
  otherAmp?: string;
  output: OutputType;
  pedals: PedalType[];
}

export interface SongTarget {
  link: string;
  artist: string;
  songName: string;
  section: SongSection;
}

export interface KnobSetting {
  label: string;
  value: number; // 0 to 10
}

export interface PedalAnalysis {
  pedalName: string;
  status: 'ACTIVE' | 'BYPASS' | 'AKTİF' | 'DEVRE DIŞI';
  action: string;
  uiType: 'WAH' | 'EQ' | 'STOMP' | 'BOUTIQUE';
  knobs: KnobSetting[];
}

export interface ToneAnalysis {
  roadmap: string;
  missingPedals: string[];
  ampSettings: KnobSetting[];
          pedalChain: PedalAnalysis[];
  guitarSettings: string;
  artistName: string;
  artistRigDetails: string;
  artistBio: string;
  criticalMissingEffect?: string | null;
}

export interface Preset {
  id: string;
  name: string;
  gear: GearProfile;
  target: SongTarget;
  analysis: ToneAnalysis;
  createdAt: number;
}

export interface HistoryItem extends Preset {}

export interface User {
  id: string;
  name: string;
  email: string;
  photoURL?: string;
  savedGear?: GearProfile;
  plan?: 'FREELOADER' | 'ROCKSTAR' | 'LEGEND';
}
