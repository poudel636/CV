import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, Modal
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { jobAPI, cvAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/config';

// Full demo job data — must match IDs used in jobs.jsx and notifications.jsx
const DEMO_JOBS = {
  d1: {
    _id: 'd1', title: 'Senior React Native Developer', company: 'TechCorp Solutions',
    location: 'San Francisco, CA', type: 'Full-time', experienceLevel: 'Senior',
    salaryMin: 120000, salaryMax: 160000, salaryCurrency: 'USD',
    applicationsCount: 24, views: 312, isFeatured: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    description: 'We are looking for a Senior React Native Developer to join our growing mobile team. You will be responsible for building and maintaining high-quality mobile applications for both iOS and Android platforms.',
    requirements: ['5+ years of React Native experience', 'Strong knowledge of JavaScript/TypeScript', 'Experience with Redux or MobX', 'Familiarity with native iOS/Android development', 'Experience with REST APIs and GraphQL'],
    responsibilities: ['Build and maintain React Native applications', 'Collaborate with design and backend teams', 'Write clean, maintainable code', 'Conduct code reviews', 'Optimize app performance'],
    skills: ['React Native', 'TypeScript', 'Redux', 'iOS', 'Android', 'REST APIs'],
  },
  d2: {
    _id: 'd2', title: 'UI/UX Designer', company: 'Creative Studio',
    location: 'Remote', type: 'Remote', experienceLevel: 'Mid',
    salaryMin: 70000, salaryMax: 95000, salaryCurrency: 'USD',
    applicationsCount: 41, views: 520, isFeatured: false,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    description: 'Join our design team to craft beautiful user experiences for our products. You will work closely with product managers and engineers to design intuitive interfaces.',
    requirements: ['3+ years of UI/UX design experience', 'Proficiency in Figma or Sketch', 'Strong portfolio of mobile/web designs', 'Understanding of design systems'],
    responsibilities: ['Create wireframes and prototypes', 'Conduct user research', 'Design responsive interfaces', 'Maintain design system'],
    skills: ['Figma', 'Sketch', 'Prototyping', 'User Research', 'Design Systems'],
  },
  d3: {
    _id: 'd3', title: 'Backend Node.js Engineer', company: 'DataFlow Inc',
    location: 'New York, NY', type: 'Full-time', experienceLevel: 'Mid',
    salaryMin: 100000, salaryMax: 130000, salaryCurrency: 'USD',
    applicationsCount: 18, views: 245, isFeatured: true,
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    description: 'Build scalable APIs and microservices for our data platform. You will design and implement backend services that handle millions of requests daily.',
    requirements: ['4+ years Node.js experience', 'Experience with MongoDB/PostgreSQL', 'Knowledge of microservices architecture', 'Familiarity with Docker/Kubernetes'],
    responsibilities: ['Design and build RESTful APIs', 'Optimize database queries', 'Implement security best practices', 'Write unit and integration tests'],
    skills: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Docker', 'AWS'],
  },
  d4: {
    _id: 'd4', title: 'Marketing Intern', company: 'GrowthHQ',
    location: 'Austin, TX', type: 'Internship', experienceLevel: 'Entry',
    salaryMin: 20000, salaryMax: 30000, salaryCurrency: 'USD',
    applicationsCount: 67, views: 890, isFeatured: false,
    createdAt: new Date(Date.now() - 345600000).toISOString(),
    description: 'Exciting internship opportunity to learn digital marketing from industry experts. You will assist with social media, content creation, and campaign management.',
    requirements: ['Currently enrolled in Marketing or related degree', 'Strong written communication skills', 'Familiarity with social media platforms'],
    responsibilities: ['Assist with social media management', 'Create content for campaigns', 'Analyze marketing metrics', 'Support email marketing efforts'],
    skills: ['Social Media', 'Content Writing', 'Google Analytics', 'Email Marketing'],
  },
  d5: {
    _id: 'd5', title: 'DevOps Engineer', company: 'CloudBase',
    location: 'Seattle, WA', type: 'Full-time', experienceLevel: 'Senior',
    salaryMin: 130000, salaryMax: 170000, salaryCurrency: 'USD',
    applicationsCount: 12, views: 178, isFeatured: false,
    createdAt: new Date(Date.now() - 432000000).toISOString(),
    description: 'Manage and scale our cloud infrastructure on AWS and GCP. You will be responsible for CI/CD pipelines, infrastructure as code, and system reliability.',
    requirements: ['5+ years DevOps experience', 'Strong AWS/GCP knowledge', 'Experience with Terraform/Ansible', 'Kubernetes expertise'],
    responsibilities: ['Manage cloud infrastructure', 'Build and maintain CI/CD pipelines', 'Implement monitoring and alerting', 'Ensure 99.9% uptime SLA'],
    skills: ['AWS', 'GCP', 'Kubernetes', 'Terraform', 'Docker', 'CI/CD'],
  },
  d6: {
    _id: 'd6', title: 'Freelance Content Writer', company: 'ContentPro',
    location: 'Remote', type: 'Contract', experienceLevel: 'Entry',
    salaryMin: 30000, salaryMax: 50000, salaryCurrency: 'USD',
    applicationsCount: 33, views: 410, isFeatured: false,
    createdAt: new Date(Date.now() - 518400000).toISOString(),
    description: 'Write engaging blog posts and articles for our clients across various industries. Flexible hours, work from anywhere.',
    requirements: ['Excellent English writing skills', 'Ability to meet deadlines', 'SEO knowledge preferred'],
    responsibilities: ['Write 3-5 articles per week', 'Research topics thoroughly', 'Optimize content for SEO'],
    skills: ['Content Writing', 'SEO', 'Research', 'Blogging'],
  },
  d7: {
    _id: 'd7', title: 'Part-time Customer Support', company: 'HelpDesk Pro',
    location: 'Chicago, IL', type: 'Part-time', experienceLevel: 'Entry',
    salaryMin: 25000, salaryMax: 35000, salaryCurrency: 'USD',
    applicationsCount: 55, views: 620, isFeatured: false,
    createdAt: new Date(Date.now() - 604800000).toISOString(),
    description: 'Provide excellent customer support via chat and email for our SaaS platform. 20 hours/week, flexible scheduling.',
    requirements: ['Strong communication skills', 'Patient and empathetic', 'Basic computer skills'],
    responsibilities: ['Respond to customer inquiries', 'Resolve technical issues', 'Escalate complex problems', 'Maintain customer satisfaction'],
    skills: ['Customer Service', 'Communication', 'Problem Solving', 'CRM Tools'],
  },
  d8: {
    _id: 'd8', title: 'Data Scientist', company: 'AI Ventures',
    location: 'Boston, MA', type: 'Full-time', experienceLevel: 'Mid',
    salaryMin: 110000, salaryMax: 145000, salaryCurrency: 'USD',
    applicationsCount: 29, views: 380, isFeatured: true,
    createdAt: new Date(Date.now() - 691200000).toISOString(),
    description: 'Apply machine learning to solve real-world business problems at scale. You will work with large datasets to build predictive models and data pipelines.',
    requirements: ['MS/PhD in Data Science or related field', 'Python and R proficiency', 'Experience with ML frameworks', 'Strong statistics background'],
    responsibilities: ['Build and deploy ML models', 'Analyze large datasets', 'Present insights to stakeholders', 'Collaborate with engineering teams'],
    skills: ['Python', 'TensorFlow', 'PyTorch', 'SQL', 'Statistics', 'Machine Learning'],
  },
  d9: {
    _id: 'd9', title: 'Remote Project Manager', company: 'AgileWorks',
    location: 'Remote', type: 'Remote', experienceLevel: 'Senior',
    salaryMin: 90000, salaryMax: 120000, salaryCurrency: 'USD',
    applicationsCount: 38, views: 445, isFeatured: false,
    createdAt: new Date(Date.now() - 777600000).toISOString(),
    description: 'Lead cross-functional teams to deliver software projects on time and budget. PMP certification preferred.',
    requirements: ['5+ years project management experience', 'PMP or Scrum Master certification', 'Experience with Agile/Scrum', 'Excellent communication skills'],
    responsibilities: ['Plan and execute project roadmaps', 'Manage stakeholder expectations', 'Run sprint ceremonies', 'Track and report project metrics'],
    skills: ['Agile', 'Scrum', 'Jira', 'Project Planning', 'Risk Management'],
  },
  d10: {
    _id: 'd10', title: 'iOS Developer Intern', company: 'AppFactory',
    location: 'Los Angeles, CA', type: 'Internship', experienceLevel: 'Entry',
    salaryMin: 22000, salaryMax: 32000, salaryCurrency: 'USD',
    applicationsCount: 44, views: 530, isFeatured: false,
    createdAt: new Date(Date.now() - 864000000).toISOString(),
    description: 'Learn iOS development while building real features for our consumer apps. Mentorship provided by senior engineers.',
    requirements: ['Knowledge of Swift or Objective-C', 'Currently enrolled in CS or related degree', 'Passion for mobile development'],
    responsibilities: ['Build iOS app features', 'Fix bugs and improve performance', 'Write unit tests', 'Participate in code reviews'],
    skills: ['Swift', 'Xcode', 'iOS SDK', 'Git', 'UIKit'],
  },
};

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [cvs, setCVs] = useState([]);
  const [selectedCV, setSelectedCV] = useState(null);

  useEffect(() => {
    const isDemoJob = id && id.toString().startsWith('d') && DEMO_JOBS[id];

    if (isDemoJob) {
      // Serve demo job locally — no API call needed
      setJob(DEMO_JOBS[id]);
      if (user?.role === 'user') {
        cvAPI.getAll()
          .then(res => {
            setCVs(res.data || []);
            if (res.data?.length > 0) setSelectedCV(res.data[0]);
          })
          .catch(() => {});
      }
      setLoading(false);
      return;
    }

    // Real job from backend
    Promise.all([
      jobAPI.getById(id),
      user?.role === 'user' ? cvAPI.getAll() : Promise.resolve({ data: [] })
    ]).then(([jobRes, cvsRes]) => {
      setJob(jobRes.data);
      setCVs(cvsRes.data || []);
      if (cvsRes.data?.length > 0) setSelectedCV(cvsRes.data[0]);
    }).catch(() => Alert.alert('Error', 'Failed to load job'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async () => {
    if (!selectedCV) return Alert.alert('Error', 'Please create a CV first');

    // Demo jobs — simulate application
    if (id.toString().startsWith('d')) {
      setShowApplyModal(false);
      Alert.alert('Applied!', `Your application for "${job.title}" has been submitted successfully!`);
      return;
    }

    setApplying(true);
    try {
      await jobAPI.apply(id, { cvId: selectedCV._id });
      setShowApplyModal(false);
      Alert.alert('Applied!', 'Your application has been submitted. The employer will be notified.');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );

  if (!job) return (
    <View style={styles.loadingContainer}>
      <Ionicons name="briefcase-outline" size={64} color={COLORS.textLight} />
      <Text style={{ color: COLORS.gray, marginTop: 12, fontSize: 16 }}>Job not found</Text>
      <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16 }}>
        <Text style={{ color: COLORS.primary, fontWeight: '700' }}>Go Back</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView>
        <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.jobIconBg}>
            <Ionicons name="briefcase" size={32} color={COLORS.primary} />
          </View>
          <Text style={styles.jobTitle}>{job.title}</Text>
          <Text style={styles.jobCompany}>{job.company}</Text>
          {job.isFeatured && (
            <View style={styles.featuredBadge}>
              <Ionicons name="star" size={12} color="#D97706" />
              <Text style={styles.featuredText}>Featured</Text>
            </View>
          )}
          <View style={styles.jobTags}>
            <Tag icon="location-outline" text={job.location} />
            <Tag icon="time-outline" text={job.type} />
            <Tag icon="trending-up-outline" text={job.experienceLevel} />
          </View>
          {job.salaryMax > 0 && (
            <View style={styles.salaryBadge}>
              <Ionicons name="cash-outline" size={16} color={COLORS.success} />
              <Text style={styles.salaryText}>
                ${(job.salaryMin / 1000).toFixed(0)}k – ${(job.salaryMax / 1000).toFixed(0)}k {job.salaryCurrency}/yr
              </Text>
            </View>
          )}
        </LinearGradient>

        <View style={styles.body}>
          <View style={styles.statsRow}>
            <StatItem icon="people-outline" label="Applicants" value={job.applicationsCount ?? 0} />
            <StatItem icon="eye-outline" label="Views" value={job.views ?? 0} />
            <StatItem icon="calendar-outline" label="Posted" value={new Date(job.createdAt).toLocaleDateString()} />
          </View>

          <Section title="Job Description">
            <Text style={styles.bodyText}>{job.description}</Text>
          </Section>

          {job.requirements?.length > 0 && (
            <Section title="Requirements">
              {job.requirements.map((r, i) => (
                <View key={i} style={styles.bulletRow}>
                  <View style={styles.bullet} />
                  <Text style={styles.bulletText}>{r}</Text>
                </View>
              ))}
            </Section>
          )}

          {job.responsibilities?.length > 0 && (
            <Section title="Responsibilities">
              {job.responsibilities.map((r, i) => (
                <View key={i} style={styles.bulletRow}>
                  <View style={styles.bullet} />
                  <Text style={styles.bulletText}>{r}</Text>
                </View>
              ))}
            </Section>
          )}

          {job.skills?.length > 0 && (
            <Section title="Required Skills">
              <View style={styles.skillsWrap}>
                {job.skills.map((s, i) => (
                  <View key={i} style={styles.skillChip}>
                    <Text style={styles.skillChipText}>{s}</Text>
                  </View>
                ))}
              </View>
            </Section>
          )}

          {job.deadline && (
            <View style={styles.deadlineCard}>
              <Ionicons name="alarm-outline" size={18} color={COLORS.warning} />
              <Text style={styles.deadlineText}>Apply before: {new Date(job.deadline).toLocaleDateString()}</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {user?.role === 'user' && (
        <View style={styles.applyBar}>
          <TouchableOpacity style={styles.applyBtn} onPress={() => setShowApplyModal(true)}>
            <Ionicons name="send" size={20} color="#fff" />
            <Text style={styles.applyBtnText}>Apply Now</Text>
          </TouchableOpacity>
        </View>
      )}

      <Modal visible={showApplyModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Apply for {job.title}</Text>
            <Text style={styles.modalSub}>Select the CV to submit with your application</Text>

            {cvs.length === 0 ? (
              <View style={styles.noCVWarning}>
                <Ionicons name="warning-outline" size={24} color={COLORS.warning} />
                <Text style={styles.noCVText}>You need to create a CV first</Text>
                <TouchableOpacity style={styles.createCVBtn} onPress={() => { setShowApplyModal(false); router.push('/cv/create'); }}>
                  <Text style={styles.createCVBtnText}>Create CV</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                {cvs.map(cv => (
                  <TouchableOpacity
                    key={cv._id}
                    style={[styles.cvOption, selectedCV?._id === cv._id && styles.cvOptionActive]}
                    onPress={() => setSelectedCV(cv)}
                  >
                    <Ionicons name="document-text" size={20} color={selectedCV?._id === cv._id ? COLORS.primary : COLORS.gray} />
                    <Text style={[styles.cvOptionText, selectedCV?._id === cv._id && { color: COLORS.primary }]}>{cv.title}</Text>
                    {selectedCV?._id === cv._id && <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />}
                  </TouchableOpacity>
                ))}
                <TouchableOpacity style={styles.submitBtn} onPress={handleApply} disabled={applying}>
                  {applying ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Submit Application</Text>}
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowApplyModal(false)}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Tag({ icon, text }) {
  if (!text) return null;
  return (
    <View style={styles.tag}>
      <Ionicons name={icon} size={12} color="rgba(255,255,255,0.8)" />
      <Text style={styles.tagText}>{text}</Text>
    </View>
  );
}

function StatItem({ icon, label, value }) {
  return (
    <View style={styles.statItem}>
      <Ionicons name={icon} size={18} color={COLORS.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 },
  header: { paddingTop: 55, paddingBottom: 24, paddingHorizontal: 20, alignItems: 'center', gap: 8 },
  backBtn: { alignSelf: 'flex-start', marginBottom: 8 },
  jobIconBg: { width: 70, height: 70, borderRadius: 18, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  jobTitle: { color: '#fff', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  jobCompany: { color: 'rgba(255,255,255,0.85)', fontSize: 16 },
  featuredBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FEF3C7', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  featuredText: { color: '#D97706', fontSize: 12, fontWeight: '700' },
  jobTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  tagText: { color: 'rgba(255,255,255,0.9)', fontSize: 12 },
  salaryBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  salaryText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  body: { padding: 20, gap: 20, paddingBottom: 100 },
  statsRow: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  statItem: { flex: 1, alignItems: 'center', gap: 4 },
  statValue: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  statLabel: { fontSize: 11, color: COLORS.gray },
  section: { gap: 10 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  bodyText: { fontSize: 14, color: COLORS.gray, lineHeight: 22 },
  bulletRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  bullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.primary, marginTop: 7 },
  bulletText: { flex: 1, fontSize: 14, color: COLORS.gray, lineHeight: 20 },
  skillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skillChip: { backgroundColor: COLORS.primaryLight, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  skillChipText: { color: COLORS.primary, fontSize: 13, fontWeight: '600' },
  deadlineCard: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FEF3C7', borderRadius: 10, padding: 12 },
  deadlineText: { color: '#92400E', fontSize: 14, fontWeight: '600' },
  applyBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: COLORS.border },
  applyBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16 },
  applyBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 14 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  modalSub: { fontSize: 14, color: COLORS.gray },
  noCVWarning: { alignItems: 'center', gap: 10, paddingVertical: 20 },
  noCVText: { fontSize: 15, color: COLORS.gray },
  createCVBtn: { backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 },
  createCVBtnText: { color: '#fff', fontWeight: '700' },
  cvOption: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border },
  cvOptionActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  cvOptionText: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.text },
  submitBtn: { backgroundColor: COLORS.primary, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cancelBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  cancelBtnText: { color: COLORS.gray, fontWeight: '600', fontSize: 15 },
});
