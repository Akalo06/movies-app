import React, { useEffect, useState } from "react";
import { View, Text, Image, ScrollView, StyleSheet, FlatList } from "react-native";
import axios from "axios";

const API_KEY = "TU_API_KEY_TMDB";
const BASE_URL = "https://api.themoviedb.org/3";

export default function MovieDetailsScreen({ route }) {
  const { movieId } = route.params;

  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);

  const fetchData = async () => {
    const movieReq = axios.get(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=es`);
    const castReq = axios.get(`${BASE_URL}/movie/${movieId}/credits?api_key=${API_KEY}&language=es`);

    const [movieRes, castRes] = await Promise.all([movieReq, castReq]);

    setMovie(movieRes.data);
    setCast(castRes.data.cast.slice(0, 10));
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (!movie) return null;

  return (
    <ScrollView style={styles.container}>
      <Image
        source={{ uri: `https://image.tmdb.org/t/p/w500${movie.backdrop_path}` }}
        style={styles.backdrop}
      />

      <View style={styles.content}>
        <Text style={styles.title}>{movie.title}</Text>

        <Text style={styles.info}>
          ⭐ {movie.vote_average.toFixed(1)} —{" "}
          {movie.genres.map(g => g.name).join(", ")}
        </Text>

        <Text style={styles.sectionTitle}>Historia</Text>
        <Text style={styles.text}>{movie.overview}</Text>

        <Text style={styles.sectionTitle}>Presupuesto</Text>
        <Text style={styles.text}>${movie.budget.toLocaleString()}</Text>

        <Text style={styles.sectionTitle}>Actores</Text>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={cast}
          keyExtractor={item => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.actorCard}>
              <Image
                source={{
                  uri: item.profile_path
                    ? `https://image.tmdb.org/t/p/w500${item.profile_path}`
                    : "https://i.imgur.com/TV0iQxY.png",
                }}
                style={styles.actorImage}
              />
              <Text style={styles.actorName}>{item.name}</Text>
              <Text style={styles.actorRole}>{item.character}</Text>
            </View>
          )}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#fff" },
  backdrop: {
    width: "100%",
    height: 240,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  content: { padding: 16 },
  title: { fontSize: 26, fontWeight: "bold" },
  info: { marginTop: 4, color: "#777" },
  sectionTitle: { marginTop: 20, fontSize: 20, fontWeight: "bold" },
  text: { marginTop: 6, fontSize: 16, lineHeight: 22 },
  actorCard: { marginRight: 14, width: 120 },
  actorImage: { width: 120, height: 150, borderRadius: 16 },
  actorName: { marginTop: 6, fontWeight: "bold", fontSize: 14 },
  actorRole: { color: "#666", fontSize: 12 },
});
