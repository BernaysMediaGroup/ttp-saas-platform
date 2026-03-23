import React from 'react';
import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';
import { ServiceAttempt, Case } from '@/lib/types';

// Register fonts (optional - using default for now)
// Font.register({ family: 'Times-Roman', src: '/fonts/times.ttf' });

const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 40,
    fontFamily: 'Times-Roman',
    fontSize: 12,
    lineHeight: 1.5,
  },
  header: {
    textAlign: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  affidavit: {
    marginBottom: 20,
  },
  paragraph: {
    marginBottom: 15,
    textAlign: 'justify',
  },
  signature: {
    marginTop: 40,
    borderTopWidth: 1,
    borderTopColor: '#000',
    borderTopStyle: 'solid',
    paddingTop: 10,
    width: 200,
  },
  notary: {
    marginTop: 40,
    textAlign: 'center',
  },
  bold: {
    fontWeight: 'bold',
  },
  underline: {
    textDecoration: 'underline',
  },
});

interface AffidavitPDFProps {
  caseData: Case;
  attempt: ServiceAttempt;
  serverName: string;
  agencyName: string;
}

export const AffidavitPDF: React.FC<AffidavitPDFProps> = ({
  caseData,
  attempt,
  serverName,
  agencyName,
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>AFFIDAVIT OF SERVICE</Text>
          <Text>State of New York</Text>
          <Text>County of {caseData.serviceAddress.split(',')[1]?.trim().split(' ')[0] || 'New York'}</Text>
        </View>

        <View style={styles.affidavit}>
          <Text style={styles.paragraph}>
            I, {serverName}, being duly sworn, depose and say:
          </Text>

          <Text style={styles.paragraph}>
            That I am over 18 years of age and a Process Server employed by {agencyName}.
          </Text>

          <Text style={styles.paragraph}>
            That on {formatDate(attempt.attemptDate)}, at approximately {formatTime(attempt.attemptDate)},
            I served the within summons and complaint upon {caseData.defendant} by {attempt.attemptType}
            at {attempt.buildingNumber} {attempt.streetName}
            {attempt.apartmentSuite ? `, ${attempt.apartmentSuite}` : ''}, {attempt.city}, {attempt.state} {attempt.zipCode}.
          </Text>

          <Text style={styles.paragraph}>
            The person served appeared to be a {attempt.perceivedRace?.toLowerCase()} {attempt.sex?.toLowerCase()},
            approximately {attempt.approximateAge} years old, {attempt.heightInches ? `${Math.floor(attempt.heightInches / 12)}'${attempt.heightInches % 12}"` : ''} tall,
            weighing approximately {attempt.weightPounds} pounds, with {attempt.hairColor?.toLowerCase()} hair.
          </Text>

          {attempt.doorDescription && (
            <Text style={styles.paragraph}>
              The door and surrounding area description: {attempt.doorDescription}.
            </Text>
          )}

          <Text style={styles.paragraph}>
            Service was {attempt.attemptResult}.
          </Text>

          <Text style={styles.paragraph}>
            The above statements are true to the best of my knowledge and belief.
          </Text>
        </View>

        <View style={styles.signature}>
          <Text>_______________________________</Text>
          <Text>{serverName}</Text>
          <Text>Process Server</Text>
        </View>

        <View style={styles.notary}>
          <Text style={styles.bold}>SWORN TO BEFORE ME THIS</Text>
          <Text>_____ DAY OF _______________, 20_____</Text>
          <Text style={{ marginTop: 20 }}>_______________________________</Text>
          <Text>Notary Public</Text>
        </View>
      </Page>
    </Document>
  );
};