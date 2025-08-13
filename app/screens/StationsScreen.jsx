import React, { useState, useEffect } from 'react';
import { View, TextInput, Button, StyleSheet, ScrollView, Alert, TouchableOpacity, Text } from 'react-native';

export default function StationsScreen() {
  const [stations, setStations] = useState([]);
  const [form, setForm] = useState({
    name: '',
    location: '',
    chargingStations: []
  });
  const [chargingForm, setChargingForm] = useState({ name: '', chargingTypes: '' });
  const [editingId, setEditingId] = useState(null);

  const serverUri = 'http://192.168.1.52:5500/api/v1/station';

  useEffect(() => {
    loadStations();
  }, []);

  const loadStations = () => {
    fetch(serverUri)
      .then(res => res.json())
      .then(json => {
        const data = Array.isArray(json) ? json : json.stations || [];
        setStations(data);
      })
      .catch(err => {
        console.error('שגיאה בטעינת תחנות:', err);
        Alert.alert('שגיאה', 'לא ניתן לטעון תחנות מהשרת');
      });
  };

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const handleChargingChange = (field, value) => {
    setChargingForm({ ...chargingForm, [field]: value });
  };

  const addChargingStation = () => {
    if (!chargingForm.name.trim()) {
      Alert.alert('שגיאה', 'אנא מלא שם לעמדת הטעינה');
      return;
    }
    const newChargingStation = {
      id: String(form.chargingStations.length + 1),
      name: chargingForm.name.trim(),
      location: form.location.trim(),
      chargingTypes: chargingForm.chargingTypes.trim()
    };
    setForm({
      ...form,
      chargingStations: [...form.chargingStations, newChargingStation]
    });
    setChargingForm({ name: '', chargingTypes: '' });
  };

  const removeChargingStation = (id) => {
    setForm({
      ...form,
      chargingStations: form.chargingStations.filter(cs => cs.id !== id)
    });
  };

  const handleAddOrUpdate = () => {
    const { name, location, chargingStations } = form;
    if (!name.trim() || !location.trim()) {
      Alert.alert('שגיאה', 'אנא מלא שם ומיקום');
      return;
    }

    const stationData = {
      name: name.trim(),
      location: location.trim(),
      chargingStations
    };

    if (editingId) {
      fetch(`${serverUri}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stationData),
      })
        .then(res => {
          if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
          return res.json();
        })
        .then(() => {
          setEditingId(null);
          setForm({ name: '', location: '', chargingStations: [] });
          loadStations();
          Alert.alert('הצלחה', 'התחנה עודכנה בהצלחה');
        })
        .catch(err => {
          console.error('שגיאה בעדכון תחנה:', err);
          Alert.alert('שגיאה', 'עדכון נכשל');
        });
    } else {
      fetch(serverUri, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stationData),
      })
        .then(res => res.json())
        .then(() => {
          setForm({ name: '', location: '', chargingStations: [] });
          loadStations();
          Alert.alert('הצלחה', 'תחנה נוספה בהצלחה');
        })
        .catch(err => {
          console.error('שגיאה בהוספה:', err);
          Alert.alert('שגיאה', 'הוספה נכשלה');
        });
    }
  };

  const handleEdit = (station) => {
    setForm({
      name: station.name || '',
      location: station.location || '',
      chargingStations: station.chargingStations || [],
    });
    setEditingId(station._id);
  };

  const handleDelete = (id) => {
    Alert.alert('מחיקת תחנה', 'האם אתה בטוח שברצונך למחוק תחנה זו?', [
      { text: 'ביטול', style: 'cancel' },
      {
        text: 'מחק',
        style: 'destructive',
        onPress: () => {
          fetch(`${serverUri}/${id}`, { method: 'DELETE' })
            .then(res => {
              if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
              return res.json();
            })
            .then(() => {
              loadStations();
              Alert.alert('הצלחה', 'התחנה נמחקה בהצלחה');
            })
            .catch(err => {
              console.error('שגיאה במחיקה:', err);
              Alert.alert('שגיאה', `מחיקה נכשלה: ${err.message}`);
            });
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>רשימת תחנות</Text>
      <ScrollView style={styles.listContainer}>
        {stations.length === 0 ? (
          <Text>אין תחנות להצגה</Text>
        ) : (
          stations.map(station => (
            <View key={station._id} style={styles.stationRow}>
              <Text style={{ fontWeight: 'bold' }}>{station.name} - {station.location}</Text>
              {station.chargingStations?.map(cs => (
                <Text key={cs.id} style={{ marginLeft: 10 }}>
                  • {cs.name} ({cs.chargingTypes || 'לא צוין סוג'})
                </Text>
              ))}
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: '#4CAF50' }]}
                  onPress={() => handleEdit(station)}
                >
                  <Text style={styles.actionText}>עדכן</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: '#f44336' }]}
                  onPress={() => handleDelete(station._id)}
                >
                  <Text style={styles.actionText}>מחק</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Text style={styles.title}>{editingId ? 'עדכן תחנה' : 'הוסף תחנה'}</Text>
      <TextInput
        placeholder="שם תחנה"
        value={form.name}
        onChangeText={val => handleChange('name', val)}
        style={styles.input}
      />
      <TextInput
        placeholder="מיקום"
        value={form.location}
        onChangeText={val => handleChange('location', val)}
        style={styles.input}
      />

      <Text style={{ fontWeight: 'bold', marginTop: 10 }}>הוסף עמדת טעינה:</Text>
      <TextInput
        placeholder="שם עמדת טעינה"
        value={chargingForm.name}
        onChangeText={val => handleChargingChange('name', val)}
        style={styles.input}
      />
      <TextInput
        placeholder="סוג טעינה"
        value={chargingForm.chargingTypes}
        onChangeText={val => handleChargingChange('chargingTypes', val)}
        style={styles.input}
      />
      <Button title="הוסף עמדת טעינה" onPress={addChargingStation} />

      {form.chargingStations.length > 0 && (
        <View style={{ marginTop: 10 }}>
          <Text>עמדות טעינה שנוספו:</Text>
          {form.chargingStations.map(cs => (
            <View key={cs.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text>{cs.name} ({cs.chargingTypes})</Text>
              <TouchableOpacity onPress={() => removeChargingStation(cs.id)}>
                <Text style={{ color: 'red' }}>מחק</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      <Button title={editingId ? 'עדכן תחנה' : 'הוסף תחנה'} onPress={handleAddOrUpdate} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 20, fontWeight: 'bold', marginVertical: 10, textAlign: 'center' },
  listContainer: { maxHeight: 250, marginBottom: 20 },
  stationRow: { marginBottom: 10, padding: 10, borderWidth: 1, borderColor: '#ccc', borderRadius: 5 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginVertical: 5, borderRadius: 5 },
  actionButtons: { flexDirection: 'row', marginTop: 5 },
  actionButton: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 5, marginHorizontal: 2 },
  actionText: { color: '#fff', fontWeight: 'bold' },
});
