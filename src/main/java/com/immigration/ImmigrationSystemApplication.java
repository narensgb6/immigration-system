package com.immigration;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import com.immigration.entity.VisaPolicy;
import com.immigration.repository.VisaPolicyRepository;
import java.util.List;
import java.util.ArrayList;

@SpringBootApplication(scanBasePackages = "com.immigration")
@EnableScheduling
public class ImmigrationSystemApplication {

	public static void main(String[] args) {
		SpringApplication.run(ImmigrationSystemApplication.class, args);
	}

	private VisaPolicy policy(String country, String visaType, String description, String requirements, double fees, String timeline) {
		VisaPolicy p = new VisaPolicy();
		p.setCountry(country);
		p.setVisaType(visaType);
		p.setDescription(description);
		p.setRequirements(requirements);
		p.setFees(fees);
		p.setProcessingTimeInfo(timeline);
		return p;
	}

	@Bean
	public CommandLineRunner seedPolicies(VisaPolicyRepository repo) {
		return args -> {
			if (repo.count() < 10) {
				repo.deleteAll(); // clear old partial seed
				List<VisaPolicy> policies = new ArrayList<>();

				// ── CANADA ──────────────────────────────────────────────────
				policies.add(policy("Canada", "Express Entry (PR)",
					"Fast-track permanent residency for skilled workers via points-based CRS system.",
					"1. CRS score > 450\n2. WES Education Evaluation\n3. Proof of Funds CAD $13,310\n4. IELTS CLB 9+\n5. Valid passport",
					1840.0, "6 Months"));
				policies.add(policy("Canada", "Study Permit",
					"Permit for international students to study at designated learning institutions (DLIs) in Canada.",
					"1. Acceptance letter from a DLI\n2. Proof of financial support (CAD $10,000/year)\n3. Language proficiency (IELTS/TOEFL)\n4. Clean criminal record",
					150.0, "8 Weeks"));
				policies.add(policy("Canada", "Spousal Open Work Permit",
					"Allows the spouse of a Canadian PR or citizen to work anywhere in Canada.",
					"1. Proof of relationship (marriage certificate)\n2. Sponsor's PR card or citizenship proof\n3. Proof of co-habitation\n4. Medical exam",
					255.0, "12 Weeks"));

				// ── UNITED STATES ────────────────────────────────────────────
				policies.add(policy("United States", "H-1B Specialty Occupation",
					"Non-immigrant work visa for specialty occupations requiring a bachelor's degree or higher.",
					"1. Job offer from US employer\n2. Bachelor's degree in specialty field\n3. Labor Condition Application (LCA)\n4. Annual lottery registration",
					2500.0, "3–6 Months"));
				policies.add(policy("United States", "EB-5 Investor Visa",
					"Immigrant investor program granting green cards to investors who create US jobs.",
					"1. Minimum $800,000 investment (TEA) or $1,050,000\n2. Create 10 full-time jobs for US workers\n3. Source of funds documentation\n4. USCIS Form I-526",
					3675.0, "24–36 Months"));
				policies.add(policy("United States", "F-1 Student Visa",
					"Non-immigrant student visa permitting full-time study at an accredited US institution.",
					"1. SEVIS registration & I-20 form\n2. Proof of financial support\n3. TOEFL/IELTS scores\n4. Embassy interview",
					350.0, "3–5 Weeks"));

				// ── UNITED KINGDOM ───────────────────────────────────────────
				policies.add(policy("United Kingdom", "Skilled Worker Visa",
					"Replaces the Tier 2 General visa for skilled workers with a job offer in the UK.",
					"1. Certificate of Sponsorship from licensed employer\n2. English language proficiency\n3. Salary ≥ £26,200\n4. Points total ≥ 70",
					1500.0, "8 Weeks"));
				policies.add(policy("United Kingdom", "Graduate Route (Post-Study)",
					"Allows international graduates to stay and work in the UK for 2 years after graduation.",
					"1. Completed UK degree at a licensed sponsor institution\n2. Valid Student visa during application\n3. Apply from within the UK",
					715.0, "4–8 Weeks"));
				policies.add(policy("United Kingdom", "Innovator Founder Visa",
					"For experienced entrepreneurs wishing to set up or run a business in the UK.",
					"1. Endorsement from an approved body\n2. Innovative, viable & scalable business idea\n3. £50,000 investment funds\n4. English proficiency B2 level",
					1191.0, "3 Months"));

				// ── AUSTRALIA ────────────────────────────────────────────────
				policies.add(policy("Australia", "Skilled Independent Visa (189)",
					"Points-tested permanent residency for skilled workers not sponsored by an employer or state.",
					"1. Occupation on MLTSSL\n2. Skills assessment from relevant authority\n3. Invitation to Apply (IA) required\n4. IELTS ≥ 6.0 each band\n5. Points score ≥ 65",
					4640.0, "8–12 Months"));
				policies.add(policy("Australia", "Temporary Skill Shortage (482)",
					"Allows Australian employers to address genuine skill shortages by sponsoring overseas workers.",
					"1. Employer sponsorship required\n2. Occupation on STSOL/MLTSSL list\n3. 2 years relevant work experience\n4. English proficiency",
					1380.0, "2–4 Months"));
				policies.add(policy("Australia", "Working Holiday Visa (417)",
					"Allows young adults (18–30) from eligible countries to holiday and work in Australia.",
					"1. Age 18–30 (35 for some countries)\n2. Eligible passport country\n3. AUD $5,000 savings\n4. No dependent children travelling with you",
					635.0, "2–4 Weeks"));

				// ── GERMANY ──────────────────────────────────────────────────
				policies.add(policy("Germany", "EU Blue Card",
					"Residence permit for highly qualified non-EU citizens with a recognised university degree.",
					"1. Recognised university degree\n2. Job offer in Germany (≥ €58,400 salary)\n3. Employer contract\n4. Health insurance",
					100.0, "4–6 Weeks"));
				policies.add(policy("Germany", "Job Seeker Visa",
					"Allows skilled professionals to enter Germany for 6 months to search for a job.",
					"1. Recognised university degree\n2. Adequate financial resources (€947/month)\n3. German or English language skills\n4. Professional work experience",
					75.0, "4–6 Weeks"));
				policies.add(policy("Germany", "Freelancer Visa (Freiberufler)",
					"Self-employment permit for freelancers and artists with German clients or contracts.",
					"1. Proof of freelance profession (liberal profession)\n2. Client contracts or letters of intent\n3. Financial viability plan\n4. Health insurance",
					100.0, "6–10 Weeks"));

				// ── JAPAN ────────────────────────────────────────────────────
				policies.add(policy("Japan", "Highly Skilled Professional Visa",
					"Special status for professionals earning high points in the Japanese points-based system.",
					"1. Points score ≥ 70 (academic background, career, salary)\n2. Job offer from Japanese company\n3. Degree in relevant field\n4. JLPT N2 (optional but preferred)",
					80.0, "4 Weeks"));
				policies.add(policy("Japan", "Specified Skilled Worker (SSW)",
					"Allows workers in 14 designated industry sectors to work in Japan for up to 5 years.",
					"1. Pass sector-specific skills test\n2. Pass Japanese language proficiency test (N4)\n3. Sponsoring employer in Japan\n4. Healthcare coverage",
					80.0, "2–3 Months"));

				// ── UAE ──────────────────────────────────────────────────────
				policies.add(policy("United Arab Emirates", "Golden Visa (10 Year)",
					"Long-term residency visa for investors, entrepreneurs, scientists, and outstanding students.",
					"1. Real estate investment ≥ AED 2,000,000 OR\n2. Investment in business ≥ AED 2,000,000 OR\n3. Outstanding academic achievement (GPA ≥ 3.8)\n4. Medical fitness\n5. Valid national ID in home country",
					2742.0, "2–4 Weeks"));
				policies.add(policy("United Arab Emirates", "Remote Work Visa (Virtual)",
					"1-year renewable visa for remote workers employed by companies outside the UAE.",
					"1. Employment with a company outside UAE\n2. Monthly income ≥ USD $3,500\n3. Health insurance valid in UAE\n4. Bank statements (1 month)",
					611.0, "5–10 Business Days"));

				// ── NEW ZEALAND ──────────────────────────────────────────────
				policies.add(policy("New Zealand", "Skilled Migrant Category (PR)",
					"Points-based residency visa for skilled workers with an offer of employment.",
					"1. Skilled job offer in NZ\n2. Age under 56\n3. English language proficiency\n4. Health & character requirements\n5. Minimum 100 points",
					3740.0, "9–12 Months"));
				policies.add(policy("New Zealand", "Working Holiday Visa",
					"Allows youth (18–30) from eligible countries to travel and work in New Zealand.",
					"1. Age 18–30 (35 for some nationalities)\n2. Valid passport from eligible country\n3. NZD $4,200 savings\n4. Return airfare or funds",
					208.0, "4–6 Weeks"));

				// ── SINGAPORE ────────────────────────────────────────────────
				policies.add(policy("Singapore", "Employment Pass (EP)",
					"Work pass for foreign professionals, managers, and executives in Singapore.",
					"1. Job offer from Singapore employer\n2. Degree from recognised institution\n3. Monthly salary ≥ SGD $5,000\n4. Employer applies on behalf",
					105.0, "3–8 Weeks"));
				policies.add(policy("Singapore", "ONE Pass (Overseas Networks & Expertise)",
					"Premium 5-year pass for top global talent earning at least SGD $30,000/month.",
					"1. Fixed monthly salary ≥ SGD $30,000\n2. Outstanding achievements in arts, sports, science, or business\n3. Singular global impact\n4. Valid passport",
					225.0, "4–8 Weeks"));

				// ── PORTUGAL ─────────────────────────────────────────────────
				policies.add(policy("Portugal", "D8 Digital Nomad Visa",
					"Long-term residency for remote workers and freelancers with income from abroad.",
					"1. Monthly income ≥ €3,040 (4× minimum wage)\n2. Remote work contract or freelance clients\n3. Health insurance\n4. Clean criminal record",
					83.0, "2–3 Months"));
				policies.add(policy("Portugal", "Golden Visa (Investment)",
					"Residency by investment program offering pathways to EU citizenship after 5 years.",
					"1. Fund investment ≥ €500,000 OR\n2. Job-creating business investment\n3. Research/cultural investment ≥ €250,000\n4. Clean criminal record\n5. Health insurance",
					5832.0, "6–8 Months"));

				// ── IRELAND ──────────────────────────────────────────────────
				policies.add(policy("Ireland", "Critical Skills Employment Permit",
					"Fast-track work permit for highly skilled workers in occupations critical to the Irish economy.",
					"1. Job offer ≥ €32,000 (or €64,000 for ineligible occupations)\n2. Relevant qualifications & experience\n3. Employer is IDA/EI supported or Revenue-registered\n4. Occupation on eligible list",
					1000.0, "8–10 Weeks"));
				policies.add(policy("Ireland", "Stamp 0 – Retirement Visa",
					"Permission to live in Ireland for retirees and persons of independent means.",
					"1. Income ≥ €50,000/year (individual)\n2. Capital assets ≥ €500,000\n3. Comprehensive private medical insurance\n4. No recourse to public funds",
					300.0, "8–12 Weeks"));

				// ── NETHERLANDS ──────────────────────────────────────────────
				policies.add(policy("Netherlands", "Highly Skilled Migrant (Kennismigrant)",
					"Work permit for highly educated professionals with a recognised Dutch employer.",
					"1. Salary ≥ €5,008/month (under 30: €3,672)\n2. Sponsor must be recognised by IND\n3. Degree from accredited university\n4. Health insurance",
					350.0, "2–4 Weeks"));
				policies.add(policy("Netherlands", "Startup Visa",
					"1-year permit to develop an innovative startup product under a facilitator in the Netherlands.",
					"1. Partnership with recognised facilitator\n2. Innovative product/service plan\n3. Sufficient personal funds\n4. Health insurance",
					350.0, "4–8 Weeks"));

				// ── SWEDEN ───────────────────────────────────────────────────
				policies.add(policy("Sweden", "Work Permit (Non-EU)",
					"Permit for non-EU citizens with a job offer in Sweden meeting salary and terms requirements.",
					"1. Signed employment contract ≥ 6 months\n2. Salary meeting collective agreement standards (≥ SEK 13,000/month)\n3. Employer offers insurance package\n4. Union consultation completed",
					2000.0, "3–4 Months"));

				// ── FRANCE ───────────────────────────────────────────────────
				policies.add(policy("France", "Talent Passport (Passeport Talent)",
					"Multi-year residence permit for highly educated or internationally recognised talent.",
					"1. Job offer with salary ≥ 1.5× average national wage\n2. Or founding a startup\n3. Or recognised artistic/scientific talent\n4. French consulate interview",
					269.0, "2–3 Months"));
				policies.add(policy("France", "Long Stay Visa (Student)",
					"Student visa for non-EU students accepted into a French higher education institution.",
					"1. Acceptance from French institution\n2. Campus France pre-registration\n3. Proof of housing in France\n4. Language proficiency (French/English)\n5. Financial means (€615/month)",
					99.0, "4–6 Weeks"));

				// ── SOUTH KOREA ──────────────────────────────────────────────
				policies.add(policy("South Korea", "D-8 Corporate Investment Visa",
					"Visa for foreign investors establishing or investing in Korean companies.",
					"1. Investment amount ≥ KRW 100,000,000\n2. Business registration in Korea\n3. Company solvency documents\n4. Passport copy & personal statement",
					60.0, "4–6 Weeks"));
				policies.add(policy("South Korea", "E-7 Special Occupation Visa",
					"Long-term work visa for professionals in specialised occupations listed by the government.",
					"1. Job offer from Korean employer\n2. Relevant degree and work experience\n3. TOPIK level 4+ (preferred)\n4. Employer sponsorship letter",
					60.0, "4–8 Weeks"));

				// ── MALAYSIA ─────────────────────────────────────────────────
				policies.add(policy("Malaysia", "DE Rantau Digital Nomad Pass",
					"Programme for digital nomads to live and work remotely from Malaysia.",
					"1. Monthly income ≥ USD $24,000/year\n2. Employment with non-Malaysian company\n3. Health insurance\n4. Clean criminal record",
					1000.0, "4–6 Weeks"));

				// ── INDIA ────────────────────────────────────────────────────
				policies.add(policy("India", "Employment Visa (E Visa)",
					"Work visa for skilled professionals employed by Indian companies or NGOs.",
					"1. Job contract with Indian company\n2. Gross salary > USD $25,000/year\n3. Employer's ROC registration proof\n4. No teaching/translation/tourism roles",
					160.0, "4 Weeks"));

				// ── BRAZIL ───────────────────────────────────────────────────
				policies.add(policy("Brazil", "VITEM V – Work Visa",
					"Authorises employment in Brazil for qualified professionals with a job offer.",
					"1. Employment contract with Brazilian company\n2. Ministry of Labour authorisation\n3. Educational credentials\n4. Consular interview",
					160.0, "4–8 Weeks"));

				// ── SAUDI ARABIA ─────────────────────────────────────────────
				policies.add(policy("Saudi Arabia", "Premium Residency (Iqama Premium)",
					"Saudi Arabia's permanent residency program for high-net-worth individuals and professionals.",
					"1. Investment ≥ SAR 4,000,000 OR SAR 800,000/year fee\n2. Clean criminal record\n3. Medical fitness test\n4. Valid passport",
					800000.0, "4–6 Weeks"));

				// ── ITALY ────────────────────────────────────────────────────
				policies.add(policy("Italy", "Startup Visa",
					"Entry visa for innovative startup founders wishing to establish in Italy.",
					"1. Application through italia.it portal\n2. Smart Visa Committee approval\n3. Innovative startup business plan\n4. Proof of funds ≥ €50,000",
					116.0, "30 Days"));
				policies.add(policy("Italy", "Nomad Visa (Lavoratori da Remoto)",
					"One-year visa for remote workers or freelancers with non-Italian employers or clients.",
					"1. Proof of remote employment or freelance income\n2. Health insurance\n3. Accommodation evidence\n4. Income > €28,000/year",
					116.0, "3 Months"));

				// ── SPAIN ────────────────────────────────────────────────────
				policies.add(policy("Spain", "Digital Nomad Visa",
					"Residency for non-EU remote workers and freelancers with mainly foreign-source income.",
					"1. Work remotely for companies outside Spain\n2. Monthly income ≥ €2,334 (200% SMI)\n3. Health insurance\n4. Clean criminal record (last 5 years)",
					73.0, "20 Business Days"));
				policies.add(policy("Spain", "Non-Lucrative Residency Visa",
					"Visa for individuals with sufficient passive income who do not intend to work in Spain.",
					"1. Passive income ≥ €2,400/month\n2. No intent to work in Spain\n3. Clean criminal record\n4. Health insurance\n5. Accommodation proof",
					80.0, "4–8 Weeks"));

				repo.saveAll(policies);
			}
		};
	}
}
