import { ref, onMounted } from 'vue';
import { createClient } from '@supabase/supabase-js';
import { themes } from './themes';

export function useTheme() {
  const theme = ref(themes[0]); // Default theme
  const config = useRuntimeConfig();
  const supabaseUrl = config.public?.supabaseUrl;
  const supabaseKey = config.public?.supabaseKey ?? '';
  const supabase = createClient(supabaseUrl, supabaseKey);

  const fetchTheme = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('settings')
        .eq('id', session.user.id)
        .single();

      if (profile?.settings?.theme) {
        const selectedTheme = themes.find(t => t.name === profile.settings.theme);
        if (selectedTheme) {
          theme.value = selectedTheme;
        }
      }
    }
  };

  fetchTheme();

  return { theme, fetchTheme };
}
