import React, { useState, useEffect } from 'react'; 
import { View, TextInput, Button, StyleSheet, ScrollView, Alert, TouchableOpacity, Text } from 'react-native'; 

export default function DriverScreen() {
  const [drivers, setDrivers] = useState([]); //  state לאחסון רשימת נהגים
  const [form, setForm] = useState({ name: '', email: '', phone: '', DOB: '' }); //  state לטופס הוספה/עדכון
  const [editingId, setEditingId] = useState(null); //  מזהה נהג שנמצא בעריכה, null אם חדש

  const serverUri = 'http://192.168.1.52:5500/api/v1/driver'; 
  // const serverUri = 'https://electric-car-server.onrender.com/api/v1/driver';

  useEffect(() => {
    loadDrivers(); //  טוען נהגים  
  }, []);

  const loadDrivers = () => {
    fetch(serverUri) //  fetch רשימת נהגים
      .then(res => res.json())
      .then(json => {
        console.log('Loaded drivers:', json); 
        // ניסיון לזהות את מערך הנהגים
        const data = Array.isArray(json)? json // אם json הוא מערך
          : json.drivers || json.Drivers || []; // אם יש key של נהגים
        setDrivers(data);
      })
      .catch(err => {
        console.error('שגיאה בטעינת נהגים:', err); 
        Alert.alert('שגיאה', 'לא ניתן לטעון נהגים מהשרת'); 
      });
  };

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value }); //עדכון שדות הטופס בצורה דינמית
  };

  const handleAddOrUpdate = () => {
    const { name, email, phone, DOB } = form;

    if (!name.trim() || !email.trim()) {
      Alert.alert('שגיאה', 'אנא מלא שם ואימייל'); 
      return;
    }

    const driverData = {
      fullName: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      DOB: DOB.trim(),
    };

    if (editingId) { 
      console.log(`Updating driver with ID: ${editingId}`);
      fetch(`${serverUri}/${editingId}`, {
        method: 'PUT', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(driverData),
      })
        .then(res => {
          if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`); 
          return res.json();
        })
        .then(() => {
          setEditingId(null); 
          setForm({ name: '', email: '', phone: '', DOB: '' });
          loadDrivers();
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
        body: JSON.stringify(driverData),
      })
        .then(res => res.json())
        .then(() => {
          setForm({ name: '', email: '', phone: '', DOB: '' });
          loadDrivers(); 
          Alert.alert('הצלחה', 'נהג נוסף בהצלחה'); 
        })
        .catch(err => {
          console.error('שגיאה בהוספה:', err);
          Alert.alert('שגיאה', 'הוספה נכשלה');
        });
    }
  };

  const handleEdit = (driver) => {
    setForm({
      name: driver.fullName || driver.name || '', //  מילוי טופס מהנהג שנבחר
      email: driver.email || '',
      phone: driver.phone || '',
      DOB: driver.DOB || '',
    });
    setEditingId(driver._id); //  הגדרת מזהה העריכה
  };

  const handleDelete = (id) => {
    console.log(`Deleting driver with ID: ${id}`);
    Alert.alert('מחיקת נהג', 'האם אתה בטוח שברצונך למחוק נהג זה?', [
      { text: 'ביטול', style: 'cancel' },
      {
        text: 'מחק',
        style: 'destructive',
        onPress: () => {
          fetch(`${serverUri}/${id}`, { method: 'DELETE' })
            .then(res => {
              console.log('Status:', res.status); 
              if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
              return res.json();
            })
            .then(() => {
              loadDrivers(); //  ריענון רשימה אחרי מחיקה
              Alert.alert('הצלחה', 'הנהג נמחק בהצלחה'); 
            })
            .catch(err => {
              console.error('שגיאה במחיקה:', err);
              Alert.alert('שגיאה', 'מחיקה נכשלה'); 
            });
        }
      }
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>רשימת נהגים</Text>
 <View style={styles.headerRow}>
              <Text style={[styles.headerCell, { flex: 2 }]}>שם</Text>
              <Text style={[styles.headerCell, { flex: 3 }]}>אימייל</Text>
              <Text style={[styles.headerCell, { flex: 2 }]}>טלפון</Text>
              <Text style={[styles.headerCell, { flex: 2 }]}>תאריך לידה</Text>
              <Text style={[styles.headerCell, { flex: 2 }]}>פעולות</Text>
            </View>
      <ScrollView style={styles.listContainer}> 
        {drivers.length === 0 ? (
          <Text>אין נהגים להצגה</Text> 
        ) : (
          <>
           
            {drivers.map(driver => (
              <View key={driver._id} style={styles.userRow}>
                <Text style={[styles.userCell, { flex: 2 }]}>{driver.fullName || driver.name}</Text>
                <Text style={[styles.userCell, { flex: 3 }]}>{driver.email}</Text>
                <Text style={[styles.userCell, { flex: 2 }]}>{driver.phone}</Text>
                <Text style={[styles.userCell, { flex: 2 }]}>{driver.DOB}</Text>

               <View style={[styles.userCell, styles.actionButtons, { flex: 2 }]}>
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#4CAF50' }]}
                    onPress={() => handleEdit(driver)} 
                  >
                    
                    <Text style={styles.actionText}>עדכן</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#f44336' }]}
                    onPress={() => handleDelete(driver._id)} 
                  >
                    <Text style={styles.actionText}>מחק</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      <Text style={styles.title}>{editingId ? 'עדכן נהג' : 'הוסף נהג חדש'}</Text>
      <TextInput placeholder="שם"  value={form.name} onChangeText={val => handleChange('name', val)} style={styles.input} />
      <TextInput placeholder="אימייל" value={form.email} onChangeText={val => handleChange('email', val)} style={styles.input} />
      <TextInput placeholder="טלפון" value={form.phone} onChangeText={val => handleChange('phone', val)} style={styles.input} />
      <TextInput placeholder="תאריך לידה" value={form.DOB} onChangeText={val => handleChange('DOB', val)} style={styles.input} />

      <Button title={editingId ? 'עדכן' : 'הוסף'} onPress={handleAddOrUpdate} /> 
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' }, // ✅ container
  title: { fontSize: 20, fontWeight: 'bold', marginVertical: 10, textAlign: 'center' },
  listContainer: { maxHeight: 250, marginBottom: 20 },
  headerRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#888', paddingBottom: 4, marginBottom: 4 },
  headerCell: { fontWeight: 'bold', fontSize: 16, color: '#555', textAlign: 'center' },
  userRow: { flexDirection: 'row', marginBottom: 6, alignItems: 'center' },
  userCell: { fontSize: 15, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginVertical: 5, borderRadius: 5 , backgroundColor: '#black'}, // ✅ input
  actionButtons: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 5 }, // ⚠️ gap לא נתמך ב־RN, עדיף marginHorizontal
  actionButton: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 5 },
  actionText: { color: '#fff', fontWeight: 'bold' }
});
