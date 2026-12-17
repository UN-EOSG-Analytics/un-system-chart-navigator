"use client";

import EntityLogo from "@/components/EntityLogo";
import PrincipalOrganField, {
  getPrincipalOrganLabel,
} from "@/components/PrincipalOrganField";
import {
  chipDisplayNames,
  externalListDisclaimer,
  footnoteDefinitions,
  headingListPages,
  featureFlags,
} from "@/lib/constants";
import { getGoverningBodies, getPlaceholder } from "@/lib/entities";
import { getToolLinks } from "@/lib/toolLinks";
import { siteFeatures } from "@/lib/siteVariant";
import {
  generateContributeUrl,
  getSidebarNotes,
  getChartPlacement,
  getLinkHost,
  normalizePrincipalOrgan,
} from "@/lib/utils";
import { Entity } from "@/types/entity";
import {
  ExternalLink as ExternalLinkIcon,
  BarChart3,
  Book,
  Briefcase,
  Database,
  DollarSign,
  Eye,
  Globe,
  ListChecks,
  Network,
  Newspaper,
  Palette,
  ScrollText,
  Target,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useState } from "react";
import { DetailDrawer } from "@un-eosg/ui/components/detail-drawer";
import { DetailField, DetailPanel } from "@un-eosg/ui/components/detail-panel";
import { DetailPanelControls } from "@un-eosg/ui/components/detail-panel-controls";
import { Check, Share2, X } from "lucide-react";
import { entityModal } from "@/lib/styles";
import { FilterLines } from "./Filters";
import type { Show } from "@/lib/filters";

const LINKEDIN_ICON_PATH =
  "M347.445,0H34.555C15.471,0,0,15.471,0,34.555v312.889C0,366.529,15.471,382,34.555,382h312.889 C366.529,382,382,366.529,382,347.444V34.555C382,15.471,366.529,0,347.445,0z M118.207,329.844c0,5.554-4.502,10.056-10.056,10.056 H65.345c-5.554,0-10.056-4.502-10.056-10.056V150.403c0-5.554,4.502-10.056,10.056-10.056h42.806 c5.554,0,10.056,4.502,10.056,10.056V329.844z M86.748,123.432c-22.459,0-40.666-18.207-40.666-40.666S64.289,42.1,86.748,42.1 s40.666,18.207,40.666,40.666S109.208,123.432,86.748,123.432z M341.91,330.654c0,5.106-4.14,9.246-9.246,9.246H286.73 c-5.106,0-9.246-4.14-9.246-9.246v-84.168c0-12.556,3.683-55.021-32.813-55.021c-28.309,0-34.051,29.066-35.204,42.11v97.079 c0,5.106-4.139,9.246-9.246,9.246h-44.426c-5.106,0-9.246-4.14-9.246-9.246V149.593c0-5.106,4.14-9.246,9.246-9.246h44.426 c5.106,0,9.246,4.14,9.246,9.246v15.655c10.497-15.753,26.097-27.912,59.312-27.912c73.552,0,73.131,68.716,73.131,106.472 L341.91,330.654L341.91,330.654z";

const INSTAGRAM_ICON_PATH =
  "M12 18C15.3137 18 18 15.3137 18 12C18 8.68629 15.3137 6 12 6C8.68629 6 6 8.68629 6 12C6 15.3137 8.68629 18 12 18ZM12 16C14.2091 16 16 14.2091 16 12C16 9.79086 14.2091 8 12 8C9.79086 8 8 9.79086 8 12C8 14.2091 9.79086 16 12 16Z M18 5C17.4477 5 17 5.44772 17 6C17 6.55228 17.4477 7 18 7C18.5523 7 19 6.55228 19 6C19 5.44772 18.5523 5 18 5Z M1.65396 4.27606C1 5.55953 1 7.23969 1 10.6V13.4C1 16.7603 1 18.4405 1.65396 19.7239C2.2292 20.8529 3.14708 21.7708 4.27606 22.346C5.55953 23 7.23969 23 10.6 23H13.4C16.7603 23 18.4405 23 19.7239 22.346C20.8529 21.7708 21.7708 20.8529 22.346 19.7239C23 18.4405 23 16.7603 23 13.4V10.6C23 7.23969 23 5.55953 22.346 4.27606C21.7708 3.14708 20.8529 2.2292 19.7239 1.65396C18.4405 1 16.7603 1 13.4 1H10.6C7.23969 1 5.55953 1 4.27606 1.65396C3.14708 2.2292 2.2292 3.14708 1.65396 4.27606ZM13.4 3H10.6C8.88684 3 7.72225 3.00156 6.82208 3.0751C5.94524 3.14674 5.49684 3.27659 5.18404 3.43597C4.43139 3.81947 3.81947 4.43139 3.43597 5.18404C3.27659 5.49684 3.14674 5.94524 3.0751 6.82208C3.00156 7.72225 3 8.88684 3 10.6V13.4C3 15.1132 3.00156 16.2777 3.0751 17.1779C3.14674 18.0548 3.27659 18.5032 3.43597 18.816C3.81947 19.5686 4.43139 20.1805 5.18404 20.564C5.49684 20.7234 5.94524 20.8533 6.82208 20.9249C7.72225 20.9984 8.88684 21 10.6 21H13.4C15.1132 21 16.2777 20.9984 17.1779 20.9249C18.0548 20.8533 18.5032 20.7234 18.816 20.564C19.5686 20.1805 20.1805 19.5686 20.564 18.816C20.7234 18.5032 20.8533 18.0548 20.9249 17.1779C20.9984 16.2777 21 15.1132 21 13.4V10.6C21 8.88684 20.9984 7.72225 20.9249 6.82208C20.8533 5.94524 20.7234 5.49684 20.564 5.18404C20.1805 4.43139 19.5686 3.81947 18.816 3.43597C18.5032 3.27659 18.0548 3.14674 17.1779 3.0751C16.2777 3.00156 15.1132 3 13.4 3Z";

// Custom X (Twitter) icon component to match lucide-react style
const XTwitterIcon = ({
  size = 24,
  className = "",
}: {
  size?: number;
  className?: string;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
    <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
  </svg>
);

interface EntityModalProps {
  entity: Entity | null;
  onClose: () => void;
  loading: boolean;
  /** The selected view (`?show=staff|ceb`): show its sourced lines */
  show?: Show;
}

/**
 * The Chart's numbered notes on this entry or heading (its marks, those of
 * the section and heading it stands under, and those its data notes
 * restate), with the Chart's numbers; then its other data notes.
 */
function ChartNotes({ entity }: { entity: Entity }) {
  const { chart, own } = getSidebarNotes(getPlaceholder(entity) ?? entity);
  if (chart.length === 0 && own.length === 0) return null;
  // One section: with both kinds, each list has a heading one level down
  const both = chart.length > 0 && own.length > 0;
  return (
    <section>
      <h3 className={entityModal.subHeader}>
        {both || own.length > 0 ? "Notes" : "Notes on the Chart"}
      </h3>
      {chart.length > 0 && (
        <div>
          {both && <h4 className={entityModal.subSubHeader}>On the Chart</h4>}
          <ol className={entityModal.chartNotes}>
            {chart.map((n) => (
              <li key={n} className={entityModal.chartNote}>
                <span className={entityModal.chartNoteNumber}>{n}</span>
                <span>{footnoteDefinitions[n]}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {own.length > 0 && (
        <div className={both ? "mt-4" : undefined}>
          {both && <h4 className={entityModal.subSubHeader}>Other notes</h4>}
          <ul className={entityModal.notes}>
            {own.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default function EntityModal({
  entity,
  onClose,
  loading,
  show = null,
}: EntityModalProps) {
  const titleId = useId();
  const [copied, setCopied] = useState(false);

  // Dev shortcut: "e" opens the entity's Airtable record
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable='true']")) return;
      if (e.key === "e" && entity?.record_id) {
        window.open(
          `https://airtable.com/appJtP9H7xvsl3yAN/tblUbh0OZdOiZyrZ3/${entity.record_id}`,
          "_blank",
        );
      }
    };
    document.addEventListener("keydown", handleKeyPress);
    return () => document.removeEventListener("keydown", handleKeyPress);
  }, [entity]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  // Reusable subheader component
  const SubHeader = ({ children }: { children: React.ReactNode }) => (
    <h3 className={entityModal.subHeader}>{children}</h3>
  );

  // Reusable field label component
  const FieldLabel = ({ children }: { children: React.ReactNode }) => (
    <span className={entityModal.fieldLabel}>{children}</span>
  );

  // Reusable badge/chip component
  const Badge = ({ children }: { children: React.ReactNode }) => (
    <span className={entityModal.badge}>{children}</span>
  );

  // Reusable field value wrapper component
  const FieldValue = ({ children }: { children: React.ReactNode }) => (
    <div className="mt-0.5">{children}</div>
  );

  // Complete field component combining label and value
  const Field = ({
    label,
    children,
  }: {
    label: string;
    children: React.ReactNode;
  }) => (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <FieldValue>{children}</FieldValue>
    </div>
  );

  // Helper function to check if a link is valid
  const isValidLink = (link: string | null | undefined): boolean => {
    return link ? link.startsWith("https") : false;
  };

  // One outbound link: icon, label, and the host it leads to
  const LinkItem = ({
    href,
    icon: Icon,
    label,
    showHost = true,
  }: {
    href: string;
    icon: React.ComponentType<{ size: number; className: string }>;
    label: string;
    /** Off where the host is the entry's own website (shown once, there) */
    showHost?: boolean;
  }) => (
    <li>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={entityModal.linkItem}
      >
        <Icon size={16} className={entityModal.linkIcon} />
        <span className={entityModal.linkLabel}>
          {label}
          <span className="sr-only"> (opens in a new tab)</span>
        </span>
        {showHost && (
          <span className={entityModal.linkHost}>{getLinkHost(href)}</span>
        )}
      </a>
    </li>
  );

  // Links to the sibling UN tools: mandates, finances, results
  // (labelled by the entry's chip label: "WFP on Open UN")
  const ToolLinkItems = ({
    id,
    tools,
  }: {
    id: string;
    tools: ReturnType<typeof getToolLinks>;
  }) => {
    const name = chipDisplayNames[id] ?? id;
    return (
      <>
        {tools.mandates && (
          <LinkItem
            href={tools.mandates}
            icon={ScrollText}
            label={`${name} on the UN Mandate Registry`}
          />
        )}
        {tools.openun && (
          <LinkItem
            href={tools.openun}
            icon={Wallet}
            label={`${name} on Open UN`}
          />
        )}
        {tools.results && (
          <LinkItem
            href={tools.results}
            icon={ListChecks}
            label={`${name} on the UN Results Portal`}
          />
        )}
      </>
    );
  };

  // A social profile: a compact icon-and-name link in a row
  const SocialItem = ({
    href,
    icon: Icon,
    label,
  }: {
    href: string;
    icon: React.ComponentType<{ size: number; className: string }>;
    label: string;
  }) => (
    <li>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={entityModal.socialItem}
      >
        <Icon size={14} className="shrink-0" />
        {label}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </li>
  );

  const LinkedinIcon = ({
    size = 18,
    className = "",
  }: {
    size?: number;
    className?: string;
  }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 382 382"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path fill="currentColor" d={LINKEDIN_ICON_PATH} />
    </svg>
  );

  const InstagramIcon = ({
    size = 18,
    className = "",
  }: {
    size?: number;
    className?: string;
  }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d={INSTAGRAM_ICON_PATH}
      />
    </svg>
  );

  // As in the open.un.org panels: the abbreviation is the title, the full
  // name sits under it. A list of bodies has no abbreviation: its name is
  // the title.
  const placeholderOf = entity ? getPlaceholder(entity) : null;
  const hasAcronym =
    !!entity && (!placeholderOf || placeholderOf.kind === "body");
  const title = loading
    ? "Loading"
    : entity
      ? hasAcronym
        ? (chipDisplayNames[entity.entity] ?? entity.entity)
        : (entity.entity_long ?? entity.entity)
      : "Entity Not Found";
  const subtitle =
    !loading &&
    entity &&
    hasAcronym &&
    entity.entity_long &&
    entity.entity_long !== title
      ? entity.entity_long
      : undefined;

  // Render body content based on state
  const renderBody = () => {
    if (loading) {
      return (
        <div className="space-y-4 p-4 sm:p-6">
          <div className="h-4 w-full animate-pulse rounded bg-gray-200"></div>
          <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200"></div>
          <div className="h-4 w-1/2 animate-pulse rounded bg-gray-200"></div>
        </div>
      );
    }

    if (!entity) {
      return (
        <div className="p-4 sm:p-6">
          <p className="text-gray-600">
            The requested entity could not be found.
          </p>
        </div>
      );
    }

    // Display-only placeholder (an external list, or a body with no record)
    const placeholder = getPlaceholder(entity);
    if (placeholder) {
      const isList = placeholder.kind === "list";
      // An organ's or group's own sidebar: a line in place of the chart path
      const fact = headingListPages.find(
        (page) => page.entity === entity.entity,
      )?.fact;
      return (
        <div className={entityModal.body}>
          {fact ? (
            <dl className={entityModal.facts}>
              <DetailField label="On the chart">
                <p className={entityModal.chartPath}>{fact}</p>
              </DetailField>
            </dl>
          ) : (
            <dl className={entityModal.facts}>
              <DetailField
                label={
                  getPrincipalOrganLabel(entity.un_principal_organ) ||
                  "Principal organ"
                }
              >
                <PrincipalOrganField
                  principalOrgan={entity.un_principal_organ}
                />
              </DetailField>
              <DetailField label="On the chart">
                {getChartPlacement(entity).map((path) => (
                  <p key={path.join("|")} className={entityModal.chartPath}>
                    {path.join(" › ")}
                  </p>
                ))}
              </DetailField>
            </dl>
          )}
          <FilterLines
            id={entity.entity}
            show={show}
            heading={(t) => <SubHeader>{t}</SubHeader>}
          />
          {placeholder.links.length > 0 && (
            <section>
              <SubHeader>{isList ? "External list" : "Links"}</SubHeader>
              <ul className={entityModal.linkList}>
                {placeholder.links.map((link) => (
                  <LinkItem
                    key={link.url}
                    href={link.url}
                    icon={ExternalLinkIcon}
                    label={link.label}
                  />
                ))}
                {!isList && (
                  <ToolLinkItems
                    id={entity.entity}
                    tools={getToolLinks(entity.entity)}
                  />
                )}
              </ul>
              {isList && (
                <p role="note" className={`mt-4 ${entityModal.disclaimer}`}>
                  {externalListDisclaimer(
                    normalizePrincipalOrgan(entity.un_principal_organ)?.[0] ??
                      null,
                  )}
                </p>
              )}
            </section>
          )}
          <ChartNotes entity={entity} />
        </div>
      );
    }

    const governing = getGoverningBodies(entity);
    // The entry's own website host: other links on it do not repeat it
    const ownHost = isValidLink(entity.entity_link)
      ? getLinkHost(entity.entity_link!)
      : null;
    const onOwnSite = (href: string) => getLinkHost(href) === ownHost;

    // Full entity content - only if entity exists
    return (
      <div className={entityModal.body}>
        {/* Logo and key facts, directly under the panel header */}
        <div className="space-y-5">
          {entity!.entity_logo_available && (
            <EntityLogo
              entityName={entity!.entity}
              entityLong={entity!.entity_long ?? undefined}
              className={entityModal.logo}
            />
          )}
          <dl className={entityModal.facts}>
            <DetailField
              label={
                getPrincipalOrganLabel(entity!.un_principal_organ) ||
                "Principal organ"
              }
            >
              <PrincipalOrganField
                principalOrgan={entity!.un_principal_organ}
              />
            </DetailField>
            {siteFeatures.headquarters && entity!.entity_headquarters && (
              <DetailField label="Headquarters">
                {entity!.entity_headquarters}
              </DetailField>
            )}
          </dl>
        </div>

        <FilterLines
          id={entity!.entity}
          show={show}
          heading={(t) => <SubHeader>{t}</SubHeader>}
        />

        {/* Governing bodies — shown here instead of as entries of their own */}
        {governing.length > 0 && (
          <section>
            <SubHeader>
              {governing.length === 1 ? "Governing body" : "Governing bodies"}
            </SubHeader>
            <ul className="space-y-3">
              {/* The body's name is its link: no second "Website" row to
                  mix up with the entry's own website under Links */}
              {governing.map((body) => (
                <li key={body.entity}>
                  {isValidLink(body.entity_link) ? (
                    <ul className={entityModal.linkList}>
                      <LinkItem
                        href={body.entity_link!}
                        icon={Globe}
                        label={body.entity_long ?? body.entity}
                        showHost={getLinkHost(body.entity_link!) !== ownHost}
                      />
                    </ul>
                  ) : (
                    <p className={entityModal.chartPath}>
                      {body.entity_long ?? body.entity}
                    </p>
                  )}
                  <p
                    className={
                      isValidLink(body.entity_link)
                        ? `${entityModal.acronym} -mt-1.5 ps-7`
                        : entityModal.acronym
                    }
                  >
                    {body.entity}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Leadership — hidden, do not remove */}
        {false &&
          (() => {
            // Check if there's any actual displayable leadership information
            const hasName =
              entity!.head_of_entity_name &&
              entity!.head_of_entity_name !== "Not applicable";
            const hasLevel =
              entity!.head_of_entity_level &&
              entity!.head_of_entity_level !== "Not applicable";

            // Only show the section if there's at least a name or level to display
            if (!hasName && !hasLevel) {
              return null;
            }

            return (
              <div>
                <SubHeader>Leadership</SubHeader>
                <div className="space-y-4">
                  {hasName && (
                    <Field label="">
                      {(() => {
                        // Temporarily hidden until headshot links are fixed
                        const hasPhoto = false; // entity!.head_of_entity_headshot_link && entity!.head_of_entity_headshot_link.trim() !== '';

                        if (hasPhoto) {
                          return (
                            <div className="ml-0.5 flex items-start gap-4">
                              <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                                <Image
                                  src={entity!.head_of_entity_headshot_link!}
                                  alt={`Portrait of ${entity!.head_of_entity_name}`}
                                  fill
                                  className="object-cover object-top"
                                  unoptimized={true}
                                  onError={(e) => {
                                    console.log(
                                      "Image failed to load:",
                                      entity!.head_of_entity_headshot_link,
                                    );
                                    e.currentTarget.style.display = "none";
                                  }}
                                />
                              </div>
                              <div className="flex min-h-20 flex-col justify-center">
                                <div>
                                  {/* Temporarily disabled link */}
                                  {/* {entity!.head_of_entity_bio_link && entity!.head_of_entity_bio_link.startsWith('https') ? (
                                                                    <a
                                                                        href={entity!.head_of_entity_bio_link}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="text-un-blue hover:opacity-80 transition-opacity duration-200 text-base font-semibold underline decoration-1 underline-offset-2 leading-relaxed block"
                                                                    >
                                                                        {entity!.head_of_entity_name}
                                                                    </a>
                                                                ) : ( */}
                                  <span className="block text-base leading-relaxed font-semibold text-un-blue">
                                    {entity!.head_of_entity_name}
                                  </span>
                                  {/* )} */}
                                  {entity!.head_of_entity_title_specific &&
                                    entity!.head_of_entity_title_specific !==
                                      "Not applicable" && (
                                      <div className="text-base leading-tight text-gray-500">
                                        {entity!.head_of_entity_title_specific}
                                      </div>
                                    )}
                                </div>
                              </div>
                            </div>
                          );
                        } else {
                          // No photo - content shifts up to align with label but maintains consistent indent
                          return (
                            <div className="ml-0.5">
                              {/* Temporarily disabled link */}
                              {/* {entity!.head_of_entity_bio_link && entity!.head_of_entity_bio_link.startsWith('https') ? (
                                                            <a
                                                                href={entity!.head_of_entity_bio_link}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-un-blue hover:opacity-80 transition-opacity duration-200 text-base font-semibold underline decoration-1 underline-offset-2 leading-relaxed block"
                                                            >
                                                                {entity!.head_of_entity_name}
                                                            </a>
                                                        ) : ( */}
                              <span className="block text-base leading-relaxed font-semibold text-un-blue">
                                {entity!.head_of_entity_name}
                              </span>
                              {/* )} */}
                              {entity!.head_of_entity_title_specific &&
                                entity!.head_of_entity_title_specific !==
                                  "Not applicable" && (
                                  <div className="text-base leading-tight text-gray-500">
                                    {entity!.head_of_entity_title_specific}
                                  </div>
                                )}
                            </div>
                          );
                        }
                      })()}
                    </Field>
                  )}
                  {hasLevel && (
                    <Field label="">
                      <Badge>{entity!.head_of_entity_level}</Badge>
                    </Field>
                  )}
                </div>
              </div>
            );
          })()}

        {/* Links */}
        {(() => {
          const tools = getToolLinks(entity!.entity);
          // The public profile links only the official website, the
          // transparency portal and the sibling UN tools
          const all = siteFeatures.allLinks;
          const hasLinks =
            Object.values(tools).some((url) => url !== null) ||
            isValidLink(entity!.entity_link) ||
            isValidLink(entity!.transparency_portal_link) ||
            (all &&
              (isValidLink(entity!.entity_news_page) ||
                isValidLink(entity!.entity_branding_page) ||
                isValidLink(entity!.entity_data_page) ||
                isValidLink(entity!.entity_careers_page) ||
                isValidLink(entity!.annual_reports_link) ||
                isValidLink(entity!.budget_financial_reporting_link) ||
                isValidLink(entity!.strategic_plan_link) ||
                isValidLink(entity!.results_framework_link) ||
                isValidLink(entity!.organizational_chart_link) ||
                isValidLink(entity!.entity_custom_mandate_registry)));

          if (!hasLinks) {
            return null;
          }

          return (
            <section>
              <SubHeader>Links</SubHeader>
              <ul className={entityModal.linkList}>
                {/* Website */}
                {isValidLink(entity!.entity_link) && (
                  <LinkItem
                    href={entity!.entity_link!}
                    icon={Globe}
                    label="Official website"
                  />
                )}

                {/* Annual Report */}
                {all && isValidLink(entity!.annual_reports_link) && (
                  <LinkItem
                    href={entity!.annual_reports_link!}
                    icon={Book}
                    label="Reports"
                    showHost={!onOwnSite(entity!.annual_reports_link!)}
                  />
                )}

                {/* The sibling UN tools, only where each has a page for
                    the entry (generated data, not Airtable) */}
                <ToolLinkItems id={entity!.entity} tools={tools} />

                {/* Entity Mandate Registry - Only show if custom mandate registry exists */}
                {all && isValidLink(entity!.entity_custom_mandate_registry) && (
                  <LinkItem
                    href={entity!.entity_custom_mandate_registry!}
                    icon={ScrollText}
                    label="Custom mandate registry"
                    showHost={
                      !onOwnSite(entity!.entity_custom_mandate_registry!)
                    }
                  />
                )}

                {/* Financials */}
                {all &&
                  isValidLink(entity!.budget_financial_reporting_link) && (
                    <LinkItem
                      href={entity!.budget_financial_reporting_link!}
                      icon={DollarSign}
                      label="Financials and budget"
                      showHost={
                        !onOwnSite(entity!.budget_financial_reporting_link!)
                      }
                    />
                  )}

                {/* Transparency Portal */}
                {isValidLink(entity!.transparency_portal_link) && (
                  <LinkItem
                    href={entity!.transparency_portal_link!}
                    icon={Eye}
                    label="Transparency portal"
                    showHost={!onOwnSite(entity!.transparency_portal_link!)}
                  />
                )}

                {/* Strategic Plan */}
                {all && isValidLink(entity!.strategic_plan_link) && (
                  <LinkItem
                    href={entity!.strategic_plan_link!}
                    icon={Target}
                    label="Strategic plan"
                    showHost={!onOwnSite(entity!.strategic_plan_link!)}
                  />
                )}

                {/* Results Framework */}
                {all && isValidLink(entity!.results_framework_link) && (
                  <LinkItem
                    href={entity!.results_framework_link!}
                    icon={BarChart3}
                    label="Results framework"
                    showHost={!onOwnSite(entity!.results_framework_link!)}
                  />
                )}

                {/* Organizational Chart */}
                {all && isValidLink(entity!.organizational_chart_link) && (
                  <LinkItem
                    href={entity!.organizational_chart_link!}
                    icon={Network}
                    label="Organizational chart"
                    showHost={!onOwnSite(entity!.organizational_chart_link!)}
                  />
                )}

                {/* Data Page */}
                {all && isValidLink(entity!.entity_data_page) && (
                  <LinkItem
                    href={entity!.entity_data_page!}
                    icon={Database}
                    label="Data portal"
                    showHost={!onOwnSite(entity!.entity_data_page!)}
                  />
                )}

                {/* News Portal */}
                {all && isValidLink(entity!.entity_news_page) && (
                  <LinkItem
                    href={entity!.entity_news_page!}
                    icon={Newspaper}
                    label="News"
                    showHost={!onOwnSite(entity!.entity_news_page!)}
                  />
                )}

                {/* Branding Page */}
                {all && isValidLink(entity!.entity_branding_page) && (
                  <LinkItem
                    href={entity!.entity_branding_page!}
                    icon={Palette}
                    label="Branding"
                    showHost={!onOwnSite(entity!.entity_branding_page!)}
                  />
                )}

                {/* Jobs Page */}
                {all && isValidLink(entity!.entity_careers_page) && (
                  <LinkItem
                    href={entity!.entity_careers_page!}
                    icon={Briefcase}
                    label="Careers"
                    showHost={!onOwnSite(entity!.entity_careers_page!)}
                  />
                )}
              </ul>
            </section>
          );
        })()}

        {/* Socials */}
        {(() => {
          // Social media only in the extended profile
          const hasSocials =
            siteFeatures.allLinks &&
            (isValidLink(entity!.socials_linkedin) ||
              isValidLink(entity!.socials_twitter) ||
              isValidLink(entity!.socials_instagram));

          if (!hasSocials) {
            return null;
          }

          return (
            <section>
              <SubHeader>Social media</SubHeader>
              <ul className={entityModal.socialList}>
                {/* LinkedIn */}
                {isValidLink(entity!.socials_linkedin) && (
                  <SocialItem
                    href={entity!.socials_linkedin!}
                    icon={LinkedinIcon}
                    label="LinkedIn"
                  />
                )}

                {/* X (formerly Twitter) */}
                {isValidLink(entity!.socials_twitter) && (
                  <SocialItem
                    href={entity!.socials_twitter!}
                    icon={XTwitterIcon}
                    label="X"
                  />
                )}

                {/* Instagram */}
                {isValidLink(entity!.socials_instagram) && (
                  <SocialItem
                    href={entity!.socials_instagram!}
                    icon={InstagramIcon}
                    label="Instagram"
                  />
                )}
              </ul>
            </section>
          );
        })()}

        {featureFlags.contribute && (
          <div className={entityModal.disclaimer}>
            <p>
              Notice something incorrect or have information to add?{" "}
              <a
                href={generateContributeUrl(entity!)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-un-blue underline decoration-1 underline-offset-2 hover:text-un-blue/80"
              >
                Let us know.
              </a>
            </p>
          </div>
        )}

        <ChartNotes entity={entity!} />
      </div>
    );
  };

  // The shared detail drawer, in its responsive layout: from 1024 px a side
  // panel below the header (no overlay; the page makes room, the chart stays
  // usable, and another chip switches the panel), below that a modal drawer
  // (focus trapped; Escape, the overlay and a swipe to the right close it).
  return (
    <DetailDrawer
      layout="responsive"
      titleId={titleId}
      onClose={onClose}
      swipeToClose
      returnFocusLabel="Back to chart"
      aria-busy={loading || undefined}
      className={entityModal.panel}
    >
      <div className="h-full" data-entity-panel="">
        <DetailPanel
          title={title}
          titleId={titleId}
          subtitle={subtitle}
          bodyClassName={entityModal.scroll}
          controls={
            <div className="relative">
              <DetailPanelControls
                share={
                  entity
                    ? {
                        label: copied
                          ? "Link copied!"
                          : "Copy link to clipboard",
                        onClick: copyLink,
                        icon: copied ? (
                          <Check aria-hidden className="size-4" />
                        ) : (
                          <Share2 aria-hidden className="size-4" />
                        ),
                      }
                    : undefined
                }
                resize={{
                  expandLabel: "Expand to full width",
                  collapseLabel: "Restore sidebar width",
                }}
                close={{
                  label: "Close sidebar",
                  onClick: onClose,
                  icon: <X aria-hidden className="size-4" />,
                }}
              />
              {copied && (
                <span role="status" className={entityModal.copied}>
                  Link copied!
                </span>
              )}
            </div>
          }
        >
          {renderBody()}
        </DetailPanel>
      </div>
    </DetailDrawer>
  );
}
