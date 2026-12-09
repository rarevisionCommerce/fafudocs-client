import React from 'react';
import TwoFaAuthPage from './TwoFaAuthPage';
import { Text, Container } from '@mantine/core';
import { Link } from 'react-router-dom';
import FafuDocsLogo from '../../components/FafuDocsLogo';

function TwoFaPage() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 md:p-6" style={{ backgroundColor: '#1A1B1E' }}>
      <Container size="sm" w="100%">
        <div className="flex flex-col items-center mb-8 animate__animated animate__fadeInDown">
          <Link to="/" className="flex flex-col items-center gap-3" style={{ textDecoration: 'none' }}>
            <FafuDocsLogo size={54} subtitle="fafudocs.com" />
          </Link>
          <Text color="dimmed" size="md" mt="xs" align="center" className="tracking-wide">
            Secure Two-Factor Authentication Portal
          </Text>
        </div>

        <TwoFaAuthPage />
        
        <div className="mt-10 text-center animate__animated animate__fadeInUp">
           <Text color="dimmed" size="sm">
             &copy; {new Date().getFullYear()} FAFUDOCS (fafudocs.com). All rights reserved.
           </Text>
        </div>
      </Container>
    </div>
  );
}

export default TwoFaPage;