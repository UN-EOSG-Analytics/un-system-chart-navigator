import {
  addedGroupHeadings,
  affiliatedEntities,
  categoryOverrideForOrgan,
  entitySortOrder,
  hideCategoryForOrgan,
  showEmptyCategoryGap,
  sortLastEntities,
  subcategoryOverrideForOrgan,
  subcategorySortOrder,
  unprintedCategoryHeadings,
  unprintedSubcategoryHeadings,
} from "@/lib/constants";
import {
  getCategoryDisplayName,
  getCategoryFootnote,
  getCategoryLink,
  naturalCompare,
} from "@/lib/utils";
import { Entity } from "@/types/entity";
import { ExternalLink as ExternalLinkIcon } from "lucide-react";
import { RefObject } from "react";
import { AnimatePresence, motion } from "motion/react";
import { usePresenceExit } from "@/lib/motion";
import Footnote from "./Footnote";
import HeadingDetailsButton from "./HeadingDetailsButton";
import { getHeadingListPage } from "@/lib/entities";
import { principalOrganConfigs } from "@/lib/constants";
import EntityContainer from "./EntitiesContainer";
import SubcategorySection from "./SectionSubcategory";
import { categorySection, subcategorySection } from "@/lib/styles";

/** A subcategory the PDF does not print counts as none (its items join the row). */
function printedSubcategory(sub: string | null | undefined): string | null {
  return sub && !unprintedSubcategoryHeadings.has(sub) ? sub : null;
}

interface CategorySectionProps {
  category: string;
  entities: Entity[];
  groupKey: string;
  onEntityClick: (entitySlug: string) => void;
  customBgColor?: string;
  customTextColor?: string;
  smallHeaders?: boolean;
  showReviewBorders?: boolean;
  chipRefs?: RefObject<Map<string, HTMLButtonElement>>;
}

export default function CategorySection({
  category,
  entities,
  groupKey,
  onEntityClick,
  customBgColor,
  customTextColor,
  smallHeaders = false,
  showReviewBorders = false,
  chipRefs,
}: CategorySectionProps) {
  const exit = usePresenceExit();
  if (entities.length === 0) return null;

  // Determine if this is an empty/blank category
  const isEmptyCategory = !category.trim();

  // Check if any entity in this category should force showing the empty category gap
  const hasEntityRequiringGap = entities.some((e) =>
    showEmptyCategoryGap.has(e.entity),
  );

  // Only show the category header if:
  // 1. There's an actual category name, OR
  // 2. At least one entity is configured to show the empty category gap
  // 3. The PDF prints the heading (unprinted ones leave an unheaded row)
  const showCategoryHeader =
    (!isEmptyCategory || hasEntityRequiringGap) &&
    !unprintedCategoryHeadings.has(`${groupKey}|${category}`);
  const categoryHeading = getCategoryDisplayName(groupKey, category);
  const categoryListPage = getHeadingListPage(groupKey, "category", category);

  // Header styling based on smallHeaders prop
  // A grouping this version adds (peacekeeping operations) is a small heading
  const headerClasses = addedGroupHeadings.has(`${groupKey}|${category}`)
    ? subcategorySection.header
    : smallHeaders
      ? categorySection.headerSmall
      : categorySection.header;

  /**
   * Get sort key for entities, handling affiliated entities that should follow their parent.
   * Returns a tuple: [parentName, isAffiliated (0 or 1), entityName]
   */
  function getAffiliatedSortKey(entity: string): [string, number, string] {
    const affiliation = affiliatedEntities[entity];
    if (affiliation) {
      return [affiliation.parent, 1, entity];
    }
    return [entity, 0, entity];
  }

  // Group entities by subcategory
  // For dual-organ entities, check if subcategory should be hidden for this organ
  const entitiesWithoutSubcategory = entities
    .filter((e) => {
      // Check if this entity should hide its category/subcategory for this organ
      const hideKey = `${e.entity}|${groupKey}`;
      const shouldHideSubcategory = hideCategoryForOrgan.has(hideKey);
      const subcategoryOverride = subcategoryOverrideForOrgan[hideKey];
      const effectiveSubcategory = printedSubcategory(
        subcategoryOverride !== undefined ? subcategoryOverride : e.subcategory,
      );

      return !effectiveSubcategory || shouldHideSubcategory;
    })
    .sort((a, b) => {
      // "sortLastEntities" always go to the end, regardless of the sort below
      const aLast = sortLastEntities.has(a.entity) ? 1 : 0;
      const bLast = sortLastEntities.has(b.entity) ? 1 : 0;
      if (aLast !== bLast) return aLast - bLast;

      // First check custom entity sort order
      const orderA = entitySortOrder[a.entity] ?? 0;
      const orderB = entitySortOrder[b.entity] ?? 0;
      if (orderA !== orderB) return orderA - orderB;

      // Then apply affiliated entity sorting
      const [parentA, isAffiliatedA, nameA] = getAffiliatedSortKey(a.entity);
      const [parentB, isAffiliatedB, nameB] = getAffiliatedSortKey(b.entity);

      const parentCompare = naturalCompare(parentA, parentB);
      if (parentCompare !== 0) return parentCompare;

      if (isAffiliatedA !== isAffiliatedB) return isAffiliatedA - isAffiliatedB;

      return naturalCompare(nameA, nameB);
    });
  const entitiesBySubcategory = entities.reduce(
    (acc: Record<string, Entity[]>, entity) => {
      // Check if this entity should hide its category/subcategory for this organ
      const hideKey = `${entity.entity}|${groupKey}`;
      const shouldHideSubcategory = hideCategoryForOrgan.has(hideKey);
      const categoryOverride = categoryOverrideForOrgan[hideKey];
      const subcategoryOverride = subcategoryOverrideForOrgan[hideKey];
      const effectiveCategory = categoryOverride || entity.category || " ";
      const effectiveSubcategory = printedSubcategory(
        subcategoryOverride !== undefined
          ? subcategoryOverride
          : entity.subcategory,
      );

      if (
        effectiveCategory === category &&
        effectiveSubcategory &&
        !shouldHideSubcategory
      ) {
        if (!acc[effectiveSubcategory]) {
          acc[effectiveSubcategory] = [];
        }
        acc[effectiveSubcategory].push(entity);
      }
      return acc;
    },
    {},
  );
  // Sort subcategories: use custom order if defined, otherwise alphabetical
  const subcategories = Object.keys(entitiesBySubcategory).sort((a, b) => {
    const orderA = subcategorySortOrder[a] ?? 0;
    const orderB = subcategorySortOrder[b] ?? 0;
    if (orderA !== orderB) return orderA - orderB;
    return naturalCompare(a, b);
  });

  return (
    <motion.div exit={exit}>
      {showCategoryHeader && (
        // `layout` keeps its text unstretched while the box grows; it fades
        // in as the chips glide into place
        <motion.h2
          layout
          className={`category-header animate-heading-in ${headerClasses}`}
        >
          {categoryListPage ? (
            <HeadingDetailsButton
              page={categoryListPage}
              onEntityClick={onEntityClick}
              organLabel={principalOrganConfigs[groupKey]?.label ?? groupKey}
            >
              {categoryHeading.trim()}
            </HeadingDetailsButton>
          ) : getCategoryLink(groupKey, category) ? (
            <a
              href={getCategoryLink(groupKey, category)!}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              {categoryHeading.trim() || "\u00A0"}
            </a>
          ) : (
            categoryHeading.trim() || "\u00A0"
          )}
          {getCategoryFootnote(groupKey, category) && (
            <Footnote
              footnoteNumbers={getCategoryFootnote(groupKey, category)!}
            />
          )}
          {getCategoryLink(groupKey, category) && (
            <ExternalLinkIcon
              className="ml-[0.15em] inline-block h-[0.75em] w-[0.75em] shrink-0 -translate-y-[0.1em] align-middle"
              aria-hidden="true"
            />
          )}
        </motion.h2>
      )}
      {/* Entities without subcategory */}
      {entitiesWithoutSubcategory.length > 0 && (
        <EntityContainer
          entities={entitiesWithoutSubcategory}
          onEntityClick={onEntityClick}
          customBgColor={customBgColor}
          customTextColor={customTextColor}
          showReviewBorders={showReviewBorders}
          chipRefs={chipRefs}
          groupKey={groupKey}
        />
      )}
      {/* Subcategory sections */}
      <AnimatePresence mode="popLayout" initial={false}>
        {subcategories.map((subcategory) => (
          <SubcategorySection
            key={subcategory}
            subcategory={subcategory}
            entities={entitiesBySubcategory[subcategory]}
            onEntityClick={onEntityClick}
            customBgColor={customBgColor}
            customTextColor={customTextColor}
            showReviewBorders={showReviewBorders}
            chipRefs={chipRefs}
            groupKey={groupKey}
          />
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
