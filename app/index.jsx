import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const API_KEY = "f7c84fb56b2671fcf8e68e5d21507ed0";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/w500";

const { width } = Dimensions.get("window");
const ITEM_WIDTH = 200;
const ITEM_SPACING = 10;

export default function Index() {
  const [popular, setPopular] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [cast, setCast] = useState([]);

  const [popularLoading, setPopularLoading] = useState(false);
  const [topRatedLoading, setTopRatedLoading] = useState(false);
  const [upcomingLoading, setUpcomingLoading] = useState(false);

  const popularPageRef = useRef(1);
  const topRatedPageRef = useRef(1);
  const upcomingPageRef = useRef(1);

  const scrollX = useRef(new Animated.Value(0)).current;
  const popularRef = useRef();

  /* ===============================
     FETCHES CON PAGINACIÓN
  =============================== */
  const loadPopular = async () => {
    if (popularLoading) return;
    setPopularLoading(true);

    const res = await fetch(
      `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=es&page=${popularPageRef.current}`
    );
    const data = await res.json();

    setPopular(prev => prev.concat(data.results));
    popularPageRef.current += 1;
    setPopularLoading(false);
  };

  const loadTopRated = async () => {
    if (topRatedLoading) return;
    setTopRatedLoading(true);

    const res = await fetch(
      `${BASE_URL}/movie/top_rated?api_key=${API_KEY}&language=es&page=${topRatedPageRef.current}`
    );
    const data = await res.json();

    setTopRated(prev => prev.concat(data.results));
    topRatedPageRef.current += 1;
    setTopRatedLoading(false);
  };

  const loadUpcoming = async () => {
    if (upcomingLoading) return;
    setUpcomingLoading(true);

    const res = await fetch(
      `${BASE_URL}/movie/upcoming?api_key=${API_KEY}&language=es&page=${upcomingPageRef.current}`
    );
    const data = await res.json();

    setUpcoming(prev => prev.concat(data.results));
    upcomingPageRef.current += 1;
    setUpcomingLoading(false);
  };

  const loadMovieDetails = async (id) => {
    const movieRes = await fetch(
      `${BASE_URL}/movie/${id}?api_key=${API_KEY}&language=es`
    );
    const movieData = await movieRes.json();

    const castRes = await fetch(
      `${BASE_URL}/movie/${id}/credits?api_key=${API_KEY}&language=es`
    );
    const castData = await castRes.json();

    setSelectedMovie(movieData);
    setCast(castData.cast.slice(0, 10));
  };

  useEffect(() => {
    loadPopular();
    loadTopRated();
    loadUpcoming();
  }, []);

  if (selectedMovie) {
    return (
      <ScrollView style={styles.container}>
        <TouchableOpacity onPress={() => setSelectedMovie(null)}>
          <Text style={styles.back}>⟵ Volver</Text>
        </TouchableOpacity>

        <Image
          source={{ uri: IMG + selectedMovie.backdrop_path }}
          style={styles.backdrop}
        />

        <View style={styles.content}>
          <Text style={styles.title}>{selectedMovie.title}</Text>
          <Text style={styles.info}>
             {selectedMovie.vote_average.toFixed(1)} —{" "}
            {selectedMovie.genres.map(g => g.name).join(", ")}
          </Text>

          <Text style={styles.sectionTitle}>Historia</Text>
          <Text style={styles.text}>{selectedMovie.overview}</Text>

          <Text style={styles.sectionTitle}>Actores</Text>
          <FlatList
            horizontal
            data={cast}
            keyExtractor={item => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.actorCard}>
                <Image
                  source={{
                    uri: item.profile_path
                      ? IMG + item.profile_path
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

  /* ========================
     CARRUSEL GRANDE INFINITO
  ======================== */
  const infinitePopular = [...popular, ...popular, ...popular];

  return (
    <ScrollView style={{ backgroundColor: "#fff" }}>
      <Text style={styles.categoryTitle}>MOVIES-APP</Text>

      <Animated.FlatList
        horizontal
        ref={popularRef}
        data={infinitePopular}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => item.id.toString() + index}
        contentContainerStyle={{
          paddingHorizontal: (width - ITEM_WIDTH) / 2,
        }}
        snapToInterval={ITEM_WIDTH + ITEM_SPACING}
        decelerationRate="fast"
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(ev) => {
          const contentWidth = (ITEM_WIDTH + ITEM_SPACING) * popular.length * 3;
          const offsetX = ev.nativeEvent.contentOffset.x;

          if (offsetX >= contentWidth - width || offsetX <= 0) {
            popularRef.current.scrollToOffset({
              offset: contentWidth / 3,
              animated: false,
            });
          }
        }}
        renderItem={({ item, index }) => {
          const inputRange = [
            (index - 1) * (ITEM_WIDTH + ITEM_SPACING),
            index * (ITEM_WIDTH + ITEM_SPACING),
            (index + 1) * (ITEM_WIDTH + ITEM_SPACING),
          ];

          const scale = scrollX.interpolate({
            inputRange,
            outputRange: [0.8, 1, 0.8],
            extrapolate: "clamp",
          });

          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.7, 1, 0.7],
            extrapolate: "clamp",
          });

          return (
            <TouchableOpacity onPress={() => loadMovieDetails(item.id)}>
              <Animated.View
                style={{
                  width: ITEM_WIDTH,
                  marginHorizontal: ITEM_SPACING / 2,
                  transform: [{ scale }],
                  opacity,
                }}
              >
                <Image
                  source={{ uri: IMG + item.poster_path }}
                  style={styles.carouselPoster}
                />
              </Animated.View>
            </TouchableOpacity>
          );
        }}
      />

      {/* ========================
         POPULARES INFINITO
      ======================== */}
      <Text style={styles.categoryTitle}>Películas Populares</Text>
      <FlatList
        horizontal
        data={popular}
        onEndReached={loadPopular}
        onEndReachedThreshold={0.4}
        ListFooterComponent={popularLoading ? <ActivityIndicator /> : null}
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => loadMovieDetails(item.id)}>
            <Image
              source={{ uri: IMG + item.poster_path }}
              style={styles.smallPoster}
            />
          </TouchableOpacity>
        )}
      />

      {/* ========================
         TOP RATED INFINITO
      ======================== */}
      <Text style={styles.categoryTitle}>Mejor Calificadas</Text>
      <FlatList
        horizontal
        data={topRated}
        onEndReached={loadTopRated}
        onEndReachedThreshold={0.4}
        ListFooterComponent={topRatedLoading ? <ActivityIndicator /> : null}
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => loadMovieDetails(item.id)}>
            <Image
              source={{ uri: IMG + item.poster_path }}
              style={styles.smallPoster}
            />
          </TouchableOpacity>
        )}
      />

      {/* ========================
         UPCOMING INFINITO
      ======================== */}
      <Text style={styles.categoryTitle}>Próximamente</Text>
      <FlatList
        horizontal
        data={upcoming}
        onEndReached={loadUpcoming}
        onEndReachedThreshold={0.4}
        ListFooterComponent={upcomingLoading ? <ActivityIndicator /> : null}
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => loadMovieDetails(item.id)}>
            <Image
              source={{ uri: IMG + item.poster_path }}
              style={styles.smallPoster}
            />
          </TouchableOpacity>
        )}
      />
      <Text style={styles.categoryTitle}></Text>
    </ScrollView>
    
  );
}

const styles = StyleSheet.create({
  back: { fontSize: 20, margin: 15 },
  container: { backgroundColor: "#fff" },
  backdrop: { width: "100%", height: 250 },
  content: { padding: 20 },

  title: { fontSize: 26, fontWeight: "bold" },
  info: { marginTop: 4, color: "#777" },
  sectionTitle: { marginTop: 20, fontSize: 20, fontWeight: "bold" },
  text: { marginTop: 6, fontSize: 16 },

  carouselPoster: { width: ITEM_WIDTH, height: 320, borderRadius: 12 },

  categoryTitle: { fontSize: 24, fontWeight: "bold", margin: 20 },
  smallPoster: { width: 80, height: 120, marginLeft: 5, borderRadius: 12 },

  actorCard: { marginRight: 14, width: 120 },
  actorImage: { width: 120, height: 150, borderRadius: 16 },
  actorName: { marginTop: 6, fontWeight: "bold", fontSize: 14 },
  actorRole: { color: "#666", fontSize: 12 },
});
