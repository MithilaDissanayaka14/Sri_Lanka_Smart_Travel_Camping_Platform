import { PACKING_CATEGORIES, type GearSuggestionGroup } from '@sl-travel/shared-types';

const groups = [
  [
    ['tent', 'Tent', 'කූඩාරම'],
    ['footprint', 'Footprint', 'කූඩාරම් යට ආවරණය'],
    ['pegs', 'Pegs', 'කූඩාරම් ඇණ'],
    ['mallet', 'Mallet', 'මිටිය'],
    ['tarp', 'Tarp', 'ජලරෝධක ආවරණය'],
    ['guylines', 'Guylines', 'කූඩාරම් රැහැන්'],
  ],
  [
    ['sleeping-bag', 'Sleeping bag', 'නිදන මල්ල'],
    ['sleeping-mat', 'Sleeping mat', 'නිදන පැදුර'],
    ['pillow', 'Pillow', 'කොට්ටය'],
    ['blanket', 'Blanket', 'බ්ලැන්කට්ටුව'],
  ],
  [
    ['portable-stove', 'Portable stove', 'ගෙන යා හැකි උදුන'],
    ['fuel', 'Fuel', 'ඉන්ධන'],
    ['lighter', 'Lighter', 'ලයිටරය'],
    ['cookware', 'Cookware', 'පිසීමේ භාජන'],
    ['utensils', 'Utensils', 'ආහාර ගැනීමේ උපකරණ'],
    ['water-bottle', 'Water bottle', 'වතුර බෝතලය'],
    ['food', 'Food', 'ආහාර'],
  ],
  [
    ['weather-clothing', 'Weather-appropriate clothing', 'කාලගුණයට සුදුසු ඇඳුම්'],
    ['rain-jacket', 'Rain jacket', 'වැහි කබාය'],
    ['spare-socks', 'Spare socks', 'අමතර මේස්'],
    ['footwear', 'Suitable footwear', 'සුදුසු පාවහන්'],
  ],
  [
    ['first-aid', 'First-aid kit', 'ප්‍රථමාධාර කට්ටලය'],
    ['medication', 'Personal medication', 'පෞද්ගලික ඖෂධ'],
    ['torch', 'Torch/headlamp', 'විදුලි පන්දම හෝ හිස් ලාම්පුව'],
    ['batteries', 'Spare batteries', 'අමතර බැටරි'],
    ['whistle', 'Whistle', 'විසිල් එක'],
  ],
  [
    ['toiletries', 'Toiletries', 'පුද්ගලික පිරිසිදුකරණ ද්‍රව්‍ය'],
    ['towel', 'Towel', 'තුවාය'],
    ['sunscreen', 'Sunscreen', 'හිරු ආරක්ෂක ආලේපනය'],
    ['repellent', 'Insect repellent', 'කෘමි විකර්ෂකය'],
  ],
  [
    ['power-bank', 'Power bank', 'අතේ ගෙන යා හැකි ආරෝපකය'],
    ['phone-charger', 'Phone charger', 'දුරකථන ආරෝපකය'],
    ['rubbish-bags', 'Rubbish bags', 'කසළ මලු'],
    ['multi-tool', 'Multi-tool', 'බහුකාර්ය මෙවලම'],
  ],
] as const;

export const GEAR_GROUPS: GearSuggestionGroup[] = PACKING_CATEGORIES.map((category, index) => ({
  category,
  items: groups[index]!.map(([key, en, si]) => ({ key, category, names: { en, si } })),
}));
export const GEAR_SUGGESTIONS = GEAR_GROUPS.flatMap(({ items }) => items);
