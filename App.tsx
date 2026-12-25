import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Linking,
  ActivityIndicator,
} from 'react-native';
import Pdf from 'react-native-pdf';
import * as DocumentPicker from 'expo-document-picker';

export default function App() {
  const [pdfUri, setPdfUri] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(0);

  // Handle PDF opened via Android "Open with" menu
  useEffect(() => {
    const handleIncomingUrl = (url: string | null) => {
      if (url && (url.startsWith('content://') || url.startsWith('file://'))) {
        setPdfUri(url);
        setFileName('Opened Document');
      }
    };

    Linking.getInitialURL().then(handleIncomingUrl);
    const subscription = Linking.addEventListener('url', (event) => {
      handleIncomingUrl(event.url);
    });

    return () => subscription.remove();
  }, []);

  const pickPdfFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setPdfUri(file.uri);
        setFileName(file.name);
        setCurrentPage(1);
      }
    } catch (error) {
      console.error('Error picking PDF:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Top Bar */}
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {pdfUri ? fileName : 'CleanPDF Reader'}
        </Text>
        <TouchableOpacity style={styles.openButton} onPress={pickPdfFile}>
          <Text style={styles.openButtonText}>{pdfUri ? 'Change' : 'Open PDF'}</Text>
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      {pdfUri ? (
        <View style={styles.pdfContainer}>
          <Pdf
            source={{ uri: pdfUri, cache: true }}
            style={styles.pdf}
            enablePaging={false}
            enableDoubleTapZoom={true}
            fitPolicy={0} // Fit width
            renderActivityIndicator={() => (
              <ActivityIndicator size="large" color="#111827" />
            )}
            onLoadComplete={(numberOfPages) => setTotalPages(numberOfPages)}
            onPageChanged={(page) => setCurrentPage(page)}
            onError={(error) => console.log('PDF Error:', error)}
          />

          {/* Floating Page Counter */}
          {totalPages > 0 && (
            <View style={styles.pageBadge}>
              <Text style={styles.pageBadgeText}>
                {currentPage} / {totalPages}
              </Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No PDF selected</Text>
          <Text style={styles.emptySubtitle}>
            Tap "Open PDF" above or open any PDF from your file manager with CleanPDF.
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: { fontSize: 16, fontWeight: '600', color: '#111827', flex: 1, marginRight: 12 },
  openButton: {
    backgroundColor: '#111827',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
  },
  openButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  pdfContainer: { flex: 1, position: 'relative' },
  pdf: { flex: 1, width: '100%', backgroundColor: '#E5E7EB' },
  pageBadge: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    backgroundColor: 'rgba(17, 24, 39, 0.85)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pageBadgeText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: '#1F2937', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 20 },
});