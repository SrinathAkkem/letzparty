import { View, Text, ScrollView } from 'react-native';
import { Colors } from '@/constants/theme';

export default function Screen() {
  return (
    <ScrollView style={ { flex: 1, backgroundColor: Colors.white } }>
      <View style={ { padding: 20 } }>
        <Text style={ { fontSize: 20, fontWeight: 'bold', color: Colors.dark } }>
          Contacts Screen
        </Text>
      </View>
    </ScrollView>
  );
}
