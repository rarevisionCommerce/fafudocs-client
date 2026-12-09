import React from "react";
import { Accordion, Title, Text, List } from "@mantine/core";
import { IconHelpCircle } from "@tabler/icons-react";
import { PageHeader } from "../../components/dashboard/DashboardUI";

function FAQpage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        icon={<IconHelpCircle size={22} />}
        title="Frequently Asked Questions & Rules"
        subtitle="Platform policies, refund eligibility, and account guidelines."
      />

      <div className="vault-card rounded-2xl p-4 sm:p-6">
        <Accordion
          variant="separated"
          radius="md"
          styles={{
            item: {
              backgroundColor: "#0a0e15",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderRadius: "12px",
              "&[data-active]": {
                backgroundColor: "#0f1621",
                borderColor: "rgba(16, 185, 129, 0.3)",
              },
            },
            control: {
              color: "#f1f5f9",
              borderRadius: "12px",
              "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.04)" },
            },
            content: { color: "#cbd5e1", fontSize: "0.9rem" },
            label: { fontWeight: 600, fontFamily: "'Space Grotesk', sans-serif" },
          }}
        >
          <Accordion.Item value="rules">
            <Accordion.Control>Rules</Accordion.Control>
            <Accordion.Panel>
              <List spacing="sm" size="sm" center>
                <List.Item>
                  1. All your balance, replenished by any method, is a part of
                  the FAFUDOCS website and is non-refundable (non-returnable)
                  outside FAFUDOCS.
                </List.Item>
                <List.Item>
                  2. We are not responsible for your links passability
                  (negotiability).
                </List.Item>
                <List.Item>
                  3. Save all purchases to your device, we wipe sold items data
                  from time to time.
                </List.Item>
                <List.Item>
                  4. In case of insults or threats, your account will be blocked
                  without refunds.
                </List.Item>
                <List.Item>5. There is no moneyback out of FAFUDOCS.</List.Item>
              </List>
            </Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item value="seller-rules">
            <Accordion.Control>Seller Rules</Accordion.Control>
            <Accordion.Panel>
              <Text size="md" weight={500} mb="md" color="white">
                We think that it will be fair for you to open seller-2-buyer
                disclosure terms via FAFUDOCS.
              </Text>
              <hr className="border-white/10 mb-4" />
              <Title order={5} color="white" mb="sm">
                Rules for seller:
              </Title>
              <List spacing="sm" size="sm" center>
                <List.Item>
                  1. All your balance, replenished by any method, is a part of
                  the FAFUDOCS website and is non-refundable (non-returnable)
                  outside FAFUDOCS.
                </List.Item>
                <List.Item>
                  2. We are not responsible for your links passability
                  (negotiability).
                </List.Item>
                <List.Item>
                  3. Save all purchases to your device, we wipe sold items data
                  from time to time.
                </List.Item>
                <List.Item>
                  4. In case of insults or threats, your account will be blocked
                  without refunds.
                </List.Item>
                <List.Item>5. There is no moneyback out of FAFUDOCS.</List.Item>
              </List>
            </Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item value="ssn-dob-rules">
            <Accordion.Control>Purchase rules for SSN/DOB</Accordion.Control>
            <Accordion.Panel>
              <Text size="sm" mb="sm">
                We are not responsible for your links passability
                (negotiability) and successfull/unsuccessfull rate.
              </Text>
              <Text size="sm" mb="xs" weight={600} color="white">
                Refund for SSN is performed only if you have reason like:
              </Text>
              <List type="ordered" withPadding spacing="xs">
                <List.Item>Holder died</List.Item>
                <List.Item>PO Box</List.Item>
                <List.Item>Incorrect main Fullz</List.Item>
              </List>
            </Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item value="google-voice-rules">
            <Accordion.Control>
              Purchase rules for Google Voice, TextNow/Mail
            </Accordion.Control>
            <Accordion.Panel>
              <List type="ordered" withPadding spacing="xs">
                <List.Item>
                  After the purchase you must change password to your own and
                  setup recovery e-mail to your own. Do it at the first login!
                </List.Item>
                <List.Item>
                  We provide limited warranty — 24 hours since purchase!
                </List.Item>
              </List>
            </Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item value="account-market-rules">
            <Accordion.Control>
              Purchase rules for buying accounts (Account market):
            </Accordion.Control>
            <Accordion.Panel>
              <List type="ordered" withPadding spacing="md">
                <List.Item>
                  We provide limited warranty — 24 hours since purchase!
                </List.Item>
                <List.Item>
                  Please use clean USA IP-address. Verify how clean it is by
                  clicking "Check IP" tab.
                </List.Item>
                <List.Item>
                  If you faced with some issues and want to claim a refund, you
                  need to:
                  <List withPadding mt="xs" type="unordered">
                    <List.Item>
                      provide a proof that you've used cookies (for example,
                      upload screenshot to imgur.com)
                    </List.Item>
                    <List.Item>
                      provide IP-address that you used for login-purposes
                    </List.Item>
                  </List>
                </List.Item>
                <List.Item>
                  You need to change the email password and account password
                  immediately after the purchase.
                </List.Item>
              </List>
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>
      </div>
    </div>
  );
}

export default FAQpage;
