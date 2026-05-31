import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Linking, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/config';

const FAQS = [
  {
    category: 'Getting Started',
    icon: 'rocket-outline',
    color: COLORS.primary,
    items: [
      { q: 'How do I create my first CV?', a: 'Go to the "My CVs" tab and tap "Create New CV". Follow the 6-step wizard to add your personal info, experience, education, skills, choose a template, and review.' },
      { q: 'What templates are available?', a: 'We offer 6 professional templates: Modern, Classic, Creative, Minimal, Executive, and Tech. Each can be customized with different colors.' },
      { q: 'Can I create multiple CVs?', a: 'Yes! You can create unlimited CVs and tailor each one for different job applications. Use the duplicate feature to quickly create variations.' },
      { q: 'How do I apply for a job?', a: 'Browse jobs in the Jobs tab, tap on a job to view details, then tap "Apply Now". Select which CV to submit and your application will be sent instantly.' },
    ]
  },
  {
    category: 'CV Builder',
    icon: 'document-text-outline',
    color: COLORS.secondary,
    items: [
      { q: 'What is the AI CV Score?', a: 'Our AI analyzes your CV across 4 dimensions: Content, Format, Keywords, and ATS Compatibility. It gives you a score out of 100 and specific suggestions to improve.' },
      { q: 'How do I share my CV?', a: 'Open your CV, tap "Share", then "Generate Share Link". Anyone with the link can view your CV without needing an account.' },
      { q: 'Can I download my CV as PDF?', a: 'Yes, from the CV preview screen tap the share/export button to save or share your CV as a PDF document.' },
      { q: 'How do I use the Cover Letter generator?', a: 'Go to Quick Actions on the home screen and tap "Cover Letter". Select a job and your CV, and our AI will generate a tailored cover letter.' },
    ]
  },
  {
    category: 'Job Applications',
    icon: 'briefcase-outline',
    color: COLORS.success,
    items: [
      { q: 'How do I track my applications?', a: 'Your applications are visible in the Home screen under "Applied" count. Employers can update your application status and you\'ll receive notifications.' },
      { q: 'Can I withdraw an application?', a: 'Yes, go to your application and tap "Withdraw Application". Note that this cannot be undone.' },
      { q: 'How do I get notified about job matches?', a: 'Enable Job Alerts in Privacy & Security settings. We\'ll notify you when new jobs matching your skills and experience are posted.' },
      { q: 'What does each application status mean?', a: 'Pending: received, Reviewed: employer viewed it, Interview: you\'re shortlisted, Offered: job offer received, Rejected: not selected this time.' },
    ]
  },
  {
    category: 'Account & Billing',
    icon: 'person-circle-outline',
    color: COLORS.warning,
    items: [
      { q: 'How do I update my profile?', a: 'Go to the Profile tab and tap "Edit". Update your information and tap "Save" to apply changes.' },
      { q: 'Is Smart CV free to use?', a: 'Smart CV offers a free tier with core features. Premium features like advanced AI analysis and unlimited CV sharing may require a subscription.' },
      { q: 'How do I delete my account?', a: 'Go to Profile → Privacy & Security → Danger Zone → Delete Account. This action is permanent and cannot be undone.' },
    ]
  },
];

export default function HelpScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState({});

  const toggleItem = (catIdx, itemIdx) => {
    const key = `${catIdx}-${itemIdx}`;
    setExpanded(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredFAQs = FAQS.map(cat => ({
    ...cat,
    items: cat.items.filter(item =>
      !search || item.q.toLowerCase().includes(search.toLowerCase()) || item.a.toLowerCase().includes(search.toLowerCase())
    )
  })).filter(cat => cat.items.length > 0);

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.success, '#047857']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Ionicons name="help-circle" size={40} color="#fff" />
        <Text style={styles.headerTitle}>Help & Support</Text>
        <Text style={styles.headerSub}>Find answers and get in touch</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Search */}
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={COLORS.gray} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search FAQs..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor={COLORS.textLight}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.gray} />
            </TouchableOpacity>
          )}
        </View>

        {/* Contact Support */}
        <View style={styles.contactCard}>
          <Text style={styles.contactTitle}>Need more help?</Text>
          <Text style={styles.contactSub}>Our support team is here for you</Text>
          <View style={styles.contactBtns}>
            <TouchableOpacity style={styles.contactBtn} onPress={() => Linking.openURL('mailto:support@smartcv.app')}>
              <Ionicons name="mail-outline" size={18} color={COLORS.primary} />
              <Text style={styles.contactBtnText}>Email Us</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.contactBtn, styles.contactBtnFilled]} onPress={() => Alert.alert('Live Chat', 'Live chat coming soon!')}>
              <Ionicons name="chatbubble-outline" size={18} color="#fff" />
              <Text style={[styles.contactBtnText, { color: '#fff' }]}>Live Chat</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Links */}
        <View style={styles.quickLinks}>
          {[
            { icon: 'book-outline', label: 'Documentation', color: COLORS.primary },
            { icon: 'play-circle-outline', label: 'Video Tutorials', color: COLORS.secondary },
            { icon: 'people-outline', label: 'Community', color: COLORS.success },
          ].map((link, i) => (
            <TouchableOpacity key={i} style={styles.quickLink} onPress={() => Alert.alert(link.label, 'Coming soon!')}>
              <View style={[styles.quickLinkIcon, { backgroundColor: link.color + '20' }]}>
                <Ionicons name={link.icon} size={20} color={link.color} />
              </View>
              <Text style={styles.quickLinkText}>{link.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* FAQs */}
        <Text style={styles.faqTitle}>Frequently Asked Questions</Text>
        {filteredFAQs.length === 0 ? (
          <View style={styles.noResults}>
            <Ionicons name="search-outline" size={40} color={COLORS.textLight} />
            <Text style={styles.noResultsText}>No results for "{search}"</Text>
          </View>
        ) : (
          filteredFAQs.map((cat, catIdx) => (
            <View key={catIdx} style={styles.faqCategory}>
              <View style={styles.catHeader}>
                <View style={[styles.catIcon, { backgroundColor: cat.color + '20' }]}>
                  <Ionicons name={cat.icon} size={16} color={cat.color} />
                </View>
                <Text style={[styles.catTitle, { color: cat.color }]}>{cat.category}</Text>
              </View>
              <View style={styles.faqCard}>
                {cat.items.map((item, itemIdx) => {
                  const key = `${catIdx}-${itemIdx}`;
                  const isOpen = expanded[key];
                  return (
                    <View key={itemIdx}>
                      <TouchableOpacity style={styles.faqRow} onPress={() => toggleItem(catIdx, itemIdx)}>
                        <Text style={styles.faqQuestion}>{item.q}</Text>
                        <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.gray} />
                      </TouchableOpacity>
                      {isOpen && (
                        <View style={styles.faqAnswer}>
                          <Text style={styles.faqAnswerText}>{item.a}</Text>
                        </View>
                      )}
                      {itemIdx < cat.items.length - 1 && <View style={styles.faqDivider} />}
                    </View>
                  );
                })}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 55, paddingBottom: 28, paddingHorizontal: 20, alignItems: 'center', gap: 8 },
  backBtn: { alignSelf: 'flex-start', marginBottom: 4 },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, gap: 16, paddingBottom: 40 },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 14, height: 48, borderWidth: 1, borderColor: COLORS.border },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text },
  contactCard: { backgroundColor: COLORS.primaryLight, borderRadius: 16, padding: 20, gap: 10 },
  contactTitle: { fontSize: 17, fontWeight: '700', color: COLORS.primary },
  contactSub: { fontSize: 13, color: COLORS.primary, opacity: 0.8 },
  contactBtns: { flexDirection: 'row', gap: 10 },
  contactBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: 10, paddingVertical: 10 },
  contactBtnFilled: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  contactBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },
  quickLinks: { flexDirection: 'row', gap: 10 },
  quickLink: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 14, alignItems: 'center', gap: 8, borderWidth: 1, borderColor: COLORS.border },
  quickLinkIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  quickLinkText: { fontSize: 12, fontWeight: '600', color: COLORS.text, textAlign: 'center' },
  faqTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  noResults: { alignItems: 'center', paddingVertical: 40, gap: 10 },
  noResultsText: { fontSize: 15, color: COLORS.gray },
  faqCategory: { gap: 8 },
  catHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  catIcon: { width: 28, height: 28, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  catTitle: { fontSize: 14, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  faqCard: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  faqRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, gap: 12 },
  faqQuestion: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.text, lineHeight: 20 },
  faqAnswer: { paddingHorizontal: 16, paddingBottom: 16, backgroundColor: COLORS.lightGray },
  faqAnswerText: { fontSize: 14, color: COLORS.gray, lineHeight: 21 },
  faqDivider: { height: 1, backgroundColor: COLORS.border },
});
