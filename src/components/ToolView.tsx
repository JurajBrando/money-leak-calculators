import BusinessDataTool from '@/components/BusinessDataTool';
import BusinessIntelligence from '@/components/BusinessIntelligence';
import ContractWins from '@/components/ContractWins';
import DomainFinder from '@/components/DomainFinder';
import LandingPageCheck from '@/components/LandingPageCheck';
import LeadMagnetTool from '@/components/LeadMagnetTool';
import OwnerEconomicsTool from '@/components/OwnerEconomicsTool';
import JobPriorityTool from '@/components/JobPriorityTool';
import CrewSizeTool from '@/components/CrewSizeTool';
import ProfitabilityTool from '@/components/ProfitabilityTool';
import SnapshotScorecardTool from '@/components/SnapshotScorecardTool';
import PowerPointBuilder from '@/components/PowerPointBuilder';
import VerticalClipTool from '@/components/VerticalClipTool';
import EmailCheckTool from '@/components/EmailCheckTool';
import ExtractTool from '@/components/ExtractTool';
import HiringPulse from '@/components/HiringPulse';
import LeadCleanTool from '@/components/LeadCleanTool';
import NewCompanies from '@/components/NewCompanies';
import OvertureLeads from '@/components/OvertureLeads';
import TechFilter from '@/components/TechFilter';
import LeadStudioTool from '@/components/LeadStudioTool';
import type { ToolDef } from '@/lib/tools';
export default function ToolView({ tool }: { tool: ToolDef }) {
  return tool.kind === 'business-intelligence' ? (
    <BusinessIntelligence key={tool.id} tool={tool} />
  ) : tool.kind === 'business-data' ? (
    <BusinessDataTool key={tool.id} tool={tool} />
  ) : tool.kind === 'lead-list' ? (
    <LeadCleanTool key={tool.id} tool={tool} />
  ) : tool.kind === 'email-check' ? (
    <EmailCheckTool key={tool.id} tool={tool} />
  ) : tool.kind === 'landing-page-check' ? (
    <LandingPageCheck key={tool.id} />
  ) : tool.id === 'tool-price-stock' || tool.id === 'tool-seo-scorecard' ? (
    <SnapshotScorecardTool key={tool.id} seo={tool.id === 'tool-seo-scorecard'} />
  ) : tool.id === 'tool-vertical-clip' ? (
    <VerticalClipTool key={tool.id} />
  ) : tool.id === 'tool-powerpoint-builder' ? (
    <PowerPointBuilder key={tool.id} />
  ) : tool.id === 'tool-am-i-profitable' ? (
    <ProfitabilityTool key={tool.id} />
  ) : tool.id === 'tool-crew-size' ? (
    <CrewSizeTool key={tool.id} />
  ) : tool.id === 'tool-job-priority' ? (
    <JobPriorityTool key={tool.id} />
  ) : tool.kind === 'owner-economics' ? (
    <OwnerEconomicsTool key={tool.id} tool={tool} />
  ) : tool.kind === 'lead-magnet' ? (
    <LeadMagnetTool key={tool.id} tool={tool} />
  ) : tool.kind === 'domains' ? (
    <DomainFinder key={tool.id} tool={tool} />
  ) : tool.kind === 'tech-filter' ? (
    <TechFilter key={tool.id} tool={tool} />
  ) : tool.kind === 'overture-leads' ? (
    <OvertureLeads key={tool.id} tool={tool} />
  ) : tool.kind === 'hiring' ? (
    <HiringPulse key={tool.id} tool={tool} />
  ) : tool.kind === 'new-companies' ? (
    <NewCompanies key={tool.id} tool={tool} />
  ) : tool.kind === 'contracts' ? (
    <ContractWins key={tool.id} tool={tool} />
  ) : tool.kind === 'outbound-app' ? (
    <LeadStudioTool key={tool.id} />
  ) : (
    <ExtractTool key={tool.id} tool={tool} />
  );
}
