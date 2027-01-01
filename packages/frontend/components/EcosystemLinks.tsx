/** Where Dropsea's sidebar points to the rest of Oxy's apps: plain links a crawler follows. */
import { Text } from '@oxy.so/bloom/typography';
import { Link } from 'expo-router';
import { View } from 'react-native';
import { useLocale } from '@/hooks/use-locale';

export function EcosystemLinks() {
  const { strings } = useLocale();
  return (
    <View className="flex-row flex-wrap gap-x-3 gap-y-1 px-2 py-1" testID="ecosystem-links">
      <Link href="https://mention.org/">
        <Text variant="caption-1-regular" className="text-text-secondary">
          {strings.footer.mention}
        </Text>
      </Link>
      <Link href="https://oxy.so/">
        <Text variant="caption-1-regular" className="text-text-secondary">
          {strings.footer.builtByOxy}
        </Text>
      </Link>
    </View>
  );
}
