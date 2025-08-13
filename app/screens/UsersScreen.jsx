import React, { useState, useEffect } from 'react';
import { View, TextInput, Button, StyleSheet, ScrollView, Alert, TouchableOpacity, Text } from 'react-native';

export default function UserScreen() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: '' });
  const [editingId, setEditingId] = useState(null);

  const serverUri = 'http://192.168.1.52:5500/api/v1/users';

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    fetch(serverUri)
      .then(res => res.json())
      .then(json => {
        const data = Array.isArray(json) ? json : json.users || [];
        setUsers(data);
        console.log('Loaded users:', data);
        
      })
      .catch(err => {
        console.error('שגיאה בטעינת משתמשים:', err);
        Alert.alert('שגיאה', 'לא ניתן לטעון משתמשים מהשרת');
      });
  };

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const handleAddOrUpdate = () => {
    if (!form.name.trim() || !form.email.trim()) {
      Alert.alert('שגיאה', 'אנא מלא שם ואימייל');
      return;
    }

    const userData = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role.trim() || 'user',
    };

    if (!editingId) {
      if (!form.password.trim()) {
        Alert.alert('שגיאה', 'אנא מלא סיסמה למשתמש חדש');
        return;
      }
      userData.password = form.password.trim();

      fetch(serverUri, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      })
        .then(res => res.json())
        .then(() => {
          setForm({ name: '', email: '', password: '', role: '' });
          loadUsers();
          Alert.alert('הצלחה', 'משתמש נוסף בהצלחה');
        })
        .catch(err => {
          console.error('שגיאה בהוספה:', err);
          Alert.alert('שגיאה', 'הוספה נכשלה');
        });
    } else {
      if (form.password.trim()) userData.password = form.password.trim();

      fetch(`${serverUri}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      })
        .then(async res => {
          if (!res.ok) {
            const errorText = await res.text();
            throw new Error(`HTTP error! Status: ${res.status} - ${errorText}`);
          }
          return res.json();
        })
        .then(() => {
          setEditingId(null);
          setForm({ name: '', email: '', password: '', role: '' });
          loadUsers();
          Alert.alert('הצלחה', 'המשתמש עודכן בהצלחה');
        })
        .catch(err => {
          console.error('שגיאה בעדכון משתמש:', err);
          Alert.alert('שגיאה', `עדכון נכשל: ${err.message}`);
        });
    }
  };

  const handleEdit = (user) => {
    setForm({
      name: user.name || '',
      email: user.email || '',
      password: '',
      role: user.role || '',
    });
    setEditingId(user._id);
  };

  const handleDelete = (id) => {
    Alert.alert('מחיקת משתמש', 'האם אתה בטוח שברצונך למחוק משתמש זה?', [
      { text: 'ביטול', style: 'cancel' },
      {
        text: 'מחק',
        style: 'destructive',
        onPress: () => {
          fetch(`${serverUri}/${id}`, { method: 'DELETE' })
            .then(async res => {
              if (!res.ok) {
                const errorText = await res.text();
                throw new Error(`HTTP error! Status: ${res.status} - ${errorText}`);
              }
              return res.json();
            })
            .then(() => {
              loadUsers();
              Alert.alert('הצלחה', 'המשתמש נמחק בהצלחה');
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
      <Text style={styles.title}>רשימת משתמשים</Text>
      <View style={styles.headerRow}>
        <Text style={[styles.headerCell, { flex: 2 }]}>שם משתמש</Text>
        <Text style={[styles.headerCell, { flex: 3 }]}>אימייל</Text>
        <Text style={[styles.headerCell, { flex: 2 }]}>תפקיד</Text>
        <Text style={[styles.headerCell, { flex: 2 }]}>פעולות</Text>
      </View>
      <ScrollView style={styles.listContainer}>
        {users.length === 0 ? (
          <Text>אין משתמשים להצגה</Text>
        ) : (
          users.map(user => (
            <View key={user._id} style={styles.userRow}>
              <Text style={[styles.userCell, { flex: 2 }]}>{user.name}</Text>
              <Text style={[styles.userCell, { flex: 3 }]}>{user.email}</Text>
              <Text style={[styles.userCell, { flex: 2 }]}>{user.role}</Text>

              <View style={[styles.userCell, styles.actionButtons, { flex: 2 }]}>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: '#4CAF50' }]}
                  onPress={() => handleEdit(user)}
                >
                  <Text style={styles.actionText}>עדכן</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: '#f44336' }]}
                  onPress={() => handleDelete(user._id)}
                >
                  <Text style={styles.actionText}>מחק</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Text style={styles.title}>{editingId ? 'עדכן משתמש' : 'הוסף משתמש חדש'}</Text>
      <TextInput
        placeholder="שם משתמש"
        value={form.name}
        onChangeText={val => handleChange('name', val)}
        style={styles.input}
      />
      <TextInput
        placeholder="אימייל"
        value={form.email}
        onChangeText={val => handleChange('email', val)}
        style={styles.input}
      />
      <TextInput
        placeholder="סיסמה"
        value={form.password}
        secureTextEntry
        onChangeText={val => handleChange('password', val)}
        style={styles.input}
      />
      <TextInput
        placeholder="תפקיד"
        value={form.role}
        onChangeText={val => handleChange('role', val)}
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
  userRow: { flexDirection: 'row', marginBottom: 6, alignItems: 'center' },
  userCell: { fontSize: 15, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginVertical: 5, borderRadius: 5 },
  actionButtons: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  actionButton: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 5, marginHorizontal: 2 },
  actionText: { color: '#fff', fontWeight: 'bold' },
});
