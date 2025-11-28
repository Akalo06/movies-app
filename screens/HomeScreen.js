import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import axios from "axios";
import MovieRow from "../components/MovieRow";

const API_KEY = "TU_API_KEY_TMDB";
const BASE_URL = "https://api.themoviedb.org/3";

export default function HomeScreen() {
  const [trending, setTrending] = useState([]);
  const [popular, setPopular] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [upcoming, setUpcoming] = useState([]);

  const fetchMovies = async () => {
    const requests = [
      axios.get(`${BASE_URL}/trending/movie/day?api_key=${API_KEY}&language=es`),
      axios.get(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=es`),
      axios.get(`${BASE_URL}/movie/top_rated?api_key=${API_KEY}&language=es`),
      axios.get(`${BASE_URL}/movie/upcoming?api_key=${API_KEY}&language=es`),
    ];

    const [t, p, tr, up] = await Promise.all(requests);

    setTrending(t.data.results);
    setPopular(p.data.results);
    setTopRated(tr.data.results);
    setUpcoming(up.data.results);
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Movies App</Text>

      <MovieRow title="Tendencias" movies={trending} />
      <MovieRow title="Populares" movies={popular} />
      <MovieRow title="Mejor calificadas" movies={topRated} />
      <MovieRow title="Próximamente" movies={upcoming} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 60,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
  },
  header: {
    fontSize: 34,
    fontWeight: "bold",
    marginBottom: 20,
  },
});
