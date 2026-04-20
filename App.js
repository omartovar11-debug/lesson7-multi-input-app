import React, { useState } from 'react';
import {
View,

Text,

TextInput,

TouchableOpacity,

FlatList,

StyleSheet,

KeyboardAvoidingView,

Platform,

SafeAreaView,

} from 'react-native';

export default function App() {
  // Single state object for all form inputs
  const [form, setForm] = useState({
    country: '',
    region: '',
  });

  // Validation errors for each field
  const [errors, setErrors] = useState({
    country: '',
    region: '',
  });

  // App states for loading, API error, and results
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [results, setResults] = useState([]);

  // Shared handler for updating any input field
  const handleChange = (key, value) => {
    setForm({ ...form, [key]: value });

    // Inline validation while user types
    setErrors((prev) => ({
      ...prev,
      [key]: value.trim() ? '' : `${key === 'country' ? 'Country' : 'Region'} is required`,
    }));
  };

  // Validate all inputs before submitting
  const validateForm = () => {
    const newErrors = {
      country: '',
      region: '',
    };

    let isValid = true;

    if (!form.country.trim()) {
      newErrors.country = 'Country name is required';
      isValid = false;
    }

    if (!form.region.trim()) {
      newErrors.region = 'Region is required';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  // Fetch data from REST Countries API
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setApiError('');
    setResults([]);

    try {
      const response = await fetch(
        `https://restcountries.com/v3.1/name/${encodeURIComponent(form.country)}`
      );

      if (!response.ok) {
        throw new Error('No countries found');
      }

      const data = await response.json();

      // Filter by region typed by user
      const filteredData = data.filter(
        (item) =>
          item.region &&
          item.region.toLowerCase() === form.region.trim().toLowerCase()
      );

      if (filteredData.length === 0) {
        setApiError('No results found for that country and region combination.');
      } else {
        setResults(filteredData);
      }
    } catch (error) {
      setApiError('Something went wrong while fetching data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Clear form and results
  const handleClear = () => {
    setForm({ country: '', region: '' });
    setErrors({ country: '', region: '' });
    setApiError('');
    setResults([]);
  };

  // Render one result card
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.countryName}>{item.name.common}</Text>
      <Text style={styles.cardText}>Capital: {item.capital ? item.capital[0] : 'N/A'}</Text>
      <Text style={styles.cardText}>Region: {item.region}</Text>
      <Text style={styles.cardText}>Population: {item.population.toLocaleString()}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Text style={styles.title}>Country Search App</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter country name"
          value={form.country}
          onChangeText={(value) => handleChange('country', value)}
        />
        {errors.country ? <Text style={styles.errorText}>{errors.country}</Text> : null}

        <TextInput
          style={styles.input}
          placeholder="Enter region (e.g. Europe)"
          value={form.region}
          onChangeText={(value) => handleChange('region', value)}
        />
        {errors.region ? <Text style={styles.errorText}>{errors.region}</Text> : null}

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, loading && styles.disabledButton]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Searching...' : 'Search'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
            <Text style={styles.buttonText}>Clear</Text>
          </TouchableOpacity>
        </View>

        {apiError ? <Text style={styles.errorText}>{apiError}</Text> : null}

        <FlatList
          data={results}
          keyExtractor={(item) => item.cca3}
          renderItem={renderItem}
          ListEmptyComponent={
            !loading && !apiError && results.length === 0 ? (
              <Text style={styles.emptyText}>No results yet</Text>
            ) : null
          }
          contentContainerStyle={styles.listContainer}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f6f8',
  },
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#222',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 6,
    fontSize: 16,
  },
  errorText: {
    color: 'red',
    marginBottom: 10,
    fontSize: 14,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 12,
  },
  button: {
    flex: 1,
    backgroundColor: '#2d89ef',
    padding: 14,
    borderRadius: 10,
    marginRight: 8,
    alignItems: 'center',
  },
  clearButton: {
    flex: 1,
    backgroundColor: '#777',
    padding: 14,
    borderRadius: 10,
    marginLeft: 8,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  countryName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#222',
  },
  cardText: {
    fontSize: 15,
    color: '#444',
    marginBottom: 4,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 30,
    color: '#666',
    fontSize: 16,
  },
});
