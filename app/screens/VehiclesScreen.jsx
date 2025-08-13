import React, { useState, useEffect } from 'react';
import { View, TextInput, Button, StyleSheet, ScrollView, Alert, TouchableOpacity, Text } from 'react-native';

export default function VehiclesScreen() {
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState({ NameVehicle: '',modelVehicle: '', typeVehicle: '', yearVehicle: '' });
  const [editingId, setEditingId] = useState(null);

  const serverUri = 'http://192.168.1.52:5500/api/v1/vehicle';

  useEffect(() => {
    loadvehicles();
  }, []);

  const loadvehicles = () => {
    fetch(serverUri)
      .then(res => res.json())
      .then(json => {
                console.log('Loaded vehicles:', json); 
        const data = Array.isArray(json) ? json : json.Vehicles ||json.vehicles || [];
        setVehicles(data);
        
        console.log('Loaded vehicle:', data);
        
      })
      .catch(err => {
        console.error('שגיאה בטעינת רכבים:', err);
        Alert.alert('שגיאה', 'לא ניתן לטעון רכבים מהשרת');
      });
  };

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const handleAddOrUpdate = () => {
    const { NameVehicle, modelVehicle, typeVehicle, yearVehicle } = form;
    if (!NameVehicle.trim() || !modelVehicle.trim()) {
      Alert.alert('שגיאה', 'אנא מלא שם ומודל');
      return;
    }

    const vehicleData = {
      NameVehicle: NameVehicle.trim(),
      modelVehicle: modelVehicle.trim(),
      typeVehicle: typeVehicle.trim(),
      yearVehicle: yearVehicle.trim(),

    };

    if (editingId) {    
       console.log(`Updating Vehicle with ID: ${editingId}`);
            fetch(`${serverUri}/${editingId}`, {
              method: 'PUT', 
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(vehicleData),
            })
              .then(res => {
                if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`); 
                return res.json();
              })
              .then(() => {
                setEditingId(null); // ✅ איפוס מצב עריכה
                setForm({ NameVehicle: '', modelVehicle: '', typeVehicle: '', yearVehicle: '' });
                loadvehicles();
                Alert.alert('הצלחה', 'הנהג עודכן בהצלחה');
              })
              .catch(err => {
                console.error('שגיאה בעדכון נהג:', err);
                Alert.alert('שגיאה', 'עדכון נכשל'); 
              });       
     
    } else { // ✅ מצב הוספה
          fetch(serverUri, {
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(vehicleData),
          })
            .then(res => res.json())
            .then(() => {
              setForm({  NameVehicle: '', modelVehicle: '', typeVehicle: '', yearVehicle: '' });
              loadvehicles(); 
              Alert.alert('הצלחה', 'נהג נוסף בהצלחה'); 
            })
            .catch(err => {
              console.error('שגיאה בהוספה:', err);
              Alert.alert('שגיאה', 'הוספה נכשלה');
            });
        }
  };

  const handleEdit = (vehicle) => {
    setForm({
      NameVehicle: vehicle.NameVehicle || '',
      modelVehicle: vehicle.modelVehicle || '',
      typeVehicle: vehicle.typeVehicle || '',
      yearVehicle: vehicle.yearVehicle || '',
    });
    setEditingId(vehicle._id);
  };

  const handleDelete = (id) => {
    Alert.alert('מחיקת רכב', 'האם אתה בטוח שברצונך למחוק רכב זה?', [
      { text: 'ביטול', style: 'cancel' },
      {
        text: 'מחק',
        style: 'destructive',
        onPress: () => {
          fetch(`${serverUri}/${id}`, { method: 'DELETE' })
            .then( res => {
              console.log('Status:', res.status); 

              if (!res.ok)  throw new Error(`HTTP error! Status: ${res.status}`);
              return res.json();
            })
            .then(() => {
              loadvehicles();
              Alert.alert('הצלחה', 'הרכב נמחק בהצלחה');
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
      <Text style={styles.title}>רשימת רכבים</Text>
      <View style={styles.headerRow}>
        <Text style={[styles.headerCell, { flex: 2 }]}>שם רכב</Text>
        <Text style={[styles.headerCell, { flex: 3 }]}>מודיל</Text>
        <Text style={[styles.headerCell, { flex: 2 }]}>סוג</Text>
        <Text style={[styles.headerCell, { flex: 2 }]}>שנה</Text>
         <Text style={[styles.headerCell, { flex: 2 }]}>פעולות</Text>

      </View>
      <ScrollView style={styles.listContainer}>
        {vehicles.length === 0 ? (
          <Text>אין רכבים להצגה</Text>
        ) : (
          <>
          {vehicles.map(vehicle => (
            <View key={vehicle._id} style={styles.vehicleRow}>
              <Text style={[styles.vehicleCell, { flex: 2 }]}>{vehicle.NameVehicle}</Text>
              <Text style={[styles.vehicleCell, { flex: 3 }]}>{vehicle.modelVehicle}</Text>
              <Text style={[styles.vehicleCell, { flex: 2 }]}>{vehicle.typeVehicle}</Text>
               <Text style={[styles.vehicleCell, { flex: 2 }]}>{vehicle.yearVehicle}</Text>

              <View style={[styles.vehicleCell, styles.actionButtons, { flex: 2 }]}>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: '#4CAF50' }]}
                  onPress={() => handleEdit(vehicle)}
                >
                  <Text style={styles.actionText}>עדכן</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: '#f44336' }]}
                  onPress={() => handleDelete(vehicle._id)}
                >
                  <Text style={styles.actionText}>מחק</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
          </>
        )}
      </ScrollView>

      <Text style={styles.title}>{editingId ? 'עדכן רכב' : 'הוסף רכב חדש'}</Text>
      <TextInput
        placeholder="שם רכב"
        value={form.NameVehicle}
        onChangeText={val => handleChange('NameVehicle', val)}
        style={styles.input}
      />
      <TextInput
        placeholder="מודיל"
        value={form.modelVehicle}
        onChangeText={val => handleChange('modelVehicle', val)}
        style={styles.input}
      />
      <TextInput
        placeholder="סוג"
        value={form.typeVehicle}
        onChangeText={val => handleChange('typeVehicle', val)}
        style={styles.input}
      />
      <TextInput
        placeholder="שנה"
        value={form.yearVehicle}
        onChangeText={val => handleChange('yearVehicle', val)}
        style={styles.input}
      />

      <Button title={editingId ? 'עדכן' : 'הוסף'} onPress={handleAddOrUpdate} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 20, fontWeight: 'bold', marginVertical: 10, textAlign: 'center' },
  listContainer: { maxHeight: 250, marginBottom: 20 },
  headerRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#888', paddingBottom: 4, marginBottom: 4 },
  headerCell: { fontWeight: 'bold', fontSize: 16, color: '#555', textAlign: 'center' },
  vehicleRow: { flexDirection: 'row', marginBottom: 6, alignItems: 'center' },
  vehicleCell: { fontSize: 15, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginVertical: 5, borderRadius: 5 },
  actionButtons: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  actionButton: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 5, marginHorizontal: 2 },
  actionText: { color: '#fff', fontWeight: 'bold' },
});
