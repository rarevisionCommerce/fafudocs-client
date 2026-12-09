import React from "react";
import { Link } from "react-router-dom";
import {
  Paper,
  Title,
  Text,
  Container,
  Button,
  Stack,
  Alert,
  Center,
  Image,
  Box
} from "@mantine/core";
import { IconArrowLeft, IconInfoCircle, IconBrandTelegram } from "@tabler/icons-react";
import FafuDocsLogo from "../components/FafuDocsLogo";

function RegisterSeller() {
  return (
    <div className="min-h-screen bg-[#07090D] flex items-center justify-center p-4">
      <Container size="xs" p={0}>
        <Paper shadow="xl" radius="md" p="xl" className="bg-[#12161D] border border-[#232934] text-white">
          <Stack spacing="lg" align="center">
            {/* Logo */}
             <Center>
                <FafuDocsLogo size={44} subtitle="fafudocs.com" />
            </Center>
            
            <Title order={3} className="text-white">Sign Up (Seller)</Title>

            <Alert icon={<IconInfoCircle size="1rem" />} title="Seller Onboarding" color="green" variant="light" className="w-full">
               <Text size="sm">Ready to start selling your products on FAFUDOCS (fafudocs.com)?</Text>
            </Alert>

            <Box className="bg-blue-600 p-4 rounded-md w-full text-center">
                 <Text weight={700} color="white">Contact us today on!</Text>
                 <Text color="white" mt={5}>JabberId: rarevision@yax.im</Text>
            </Box>

            <Button 
                component={Link} 
                to="/" 
                variant="subtle" 
                color="gray" 
                leftIcon={<IconArrowLeft size="1rem" />}
            >
                Back to Login
            </Button>
          </Stack>
        </Paper>
      </Container>
    </div>
  );
}

export default RegisterSeller;

