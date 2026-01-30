-- ToneMaster AI Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  name TEXT NOT NULL,
  photo_url TEXT,
  plan TEXT DEFAULT 'FREELOADER' CHECK (plan IN ('FREELOADER', 'ROCKSTAR', 'LEGEND')),
  saved_gear JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tone analysis history
CREATE TABLE IF NOT EXISTS public.tone_history (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  artist TEXT NOT NULL,
  song_name TEXT NOT NULL,
  section TEXT NOT NULL,
  gear JSONB NOT NULL,
  analysis JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Saved presets/tones
CREATE TABLE IF NOT EXISTS public.presets (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  artist TEXT NOT NULL,
  song_name TEXT NOT NULL,
  section TEXT NOT NULL,
  gear JSONB NOT NULL,
  analysis JSONB NOT NULL,
  is_public BOOLEAN DEFAULT FALSE,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Preset likes
CREATE TABLE IF NOT EXISTS public.preset_likes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  preset_id UUID REFERENCES public.presets(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(preset_id, user_id)
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tone_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.presets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.preset_likes ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Tone history policies
CREATE POLICY "Users can view their own tone history"
  ON public.tone_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tone history"
  ON public.tone_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tone history"
  ON public.tone_history FOR DELETE
  USING (auth.uid() = user_id);

-- Presets policies
CREATE POLICY "Public presets are viewable by everyone"
  ON public.presets FOR SELECT
  USING (is_public = true OR auth.uid() = user_id);

CREATE POLICY "Users can insert their own presets"
  ON public.presets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own presets"
  ON public.presets FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own presets"
  ON public.presets FOR DELETE
  USING (auth.uid() = user_id);

-- Preset likes policies
CREATE POLICY "Preset likes are viewable by everyone"
  ON public.preset_likes FOR SELECT
  USING (true);

CREATE POLICY "Users can like presets"
  ON public.preset_likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike their own likes"
  ON public.preset_likes FOR DELETE
  USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS tone_history_user_id_idx ON public.tone_history(user_id);
CREATE INDEX IF NOT EXISTS tone_history_created_at_idx ON public.tone_history(created_at DESC);
CREATE INDEX IF NOT EXISTS presets_user_id_idx ON public.presets(user_id);
CREATE INDEX IF NOT EXISTS presets_is_public_idx ON public.presets(is_public) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS presets_created_at_idx ON public.presets(created_at DESC);
CREATE INDEX IF NOT EXISTS preset_likes_preset_id_idx ON public.preset_likes(preset_id);
CREATE INDEX IF NOT EXISTS preset_likes_user_id_idx ON public.preset_likes(user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_presets_updated_at
  BEFORE UPDATE ON public.presets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, photo_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'Gitarist'),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
