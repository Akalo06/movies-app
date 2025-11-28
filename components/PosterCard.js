// movies-app/components/PosterCard.js
import { useRouter } from "expo-router";
import { Image, StyleSheet, TouchableOpacity } from "react-native";

export default function PosterCard({ movie }) {
  const router = useRouter();

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => router.push(`/tabs/MovieDetailsScreen?movieId=${movie.id}`)}
    >
      <Image
        source={{ uri: `https://image.tmdb.org/t/p/w500${movie.poster_path}` }}
        style={styles.image}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { marginRight: 12 },
  image: { width: 140, height: 210, borderRadius: 18 },
});
