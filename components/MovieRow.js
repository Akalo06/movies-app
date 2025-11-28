// movies-app/components/MovieRow.js
import { FlatList, StyleSheet, Text, View } from "react-native";
import PosterCard from "./PosterCard";

export default function MovieRow({ title, movies }) {
  if (!movies || movies.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={movies}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <PosterCard movie={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 28 },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 10 },
});
