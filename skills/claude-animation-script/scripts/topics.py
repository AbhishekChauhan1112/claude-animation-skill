"""Print the complete topic menu or resolve one numbered selection."""
import argparse

GROUPS = {
    'Ancient history': 'Ancient history|Ancient Egypt|Mesopotamia|Ancient Greece|Roman Empire|Indus Valley|Maya civilization|Persia|Ancient Nubia|Archaeological mysteries',
    'Asia': 'China|Imperial China|Silk Road|Samurai Japan|Korean kingdoms|Indian history|Mughal Empire|Mongol Empire|Tibetan history|Southeast Asian kingdoms',
    'World history': 'Medieval Europe|Vikings|Ottoman Empire|African kingdoms|Inca Empire|Pacific navigators|Renaissance|Industrial Revolution|World War I|World War II',
    'Politics and society': 'Politics|Elections|Political scandals|Diplomacy|Revolutions|Cold War|Royal succession|Civil rights|Propaganda|Border disputes',
    'Travel and transport': 'Trains|Railway mysteries|Subways|Aviation|Ships and ferries|Submarines|Road trips|Vintage cars|Space travel|Lost expeditions',
    'Mysteries': 'Detective stories|Locked rooms|Missing people|Lost cities|Treasure hunts|Secret societies|Unexplained signals|Disguises|Art theft|Courtroom puzzles',
    'Science and technology': 'Astronomy|Physics|Chemistry|Mathematics|Optical illusions|Robotics|Artificial intelligence|Inventions|Timekeeping|Everyday machines',
    'Nature and survival': 'Wildlife|Deep oceans|Rainforests|Deserts|Mountains|Polar survival|Volcanoes|Earthquakes|Extreme weather|Animal intelligence',
    'Cities and work': 'Factories|Mines|Farming|Construction|Bridges|Architecture|Firefighters|Lighthouses|Postal workers|Underground cities',
    'Money and culture': 'Banks|Business rivalries|Trade and markets|Counterfeit goods|Economic history|Food origins|Sports|Art history|Language origins|Unusual customs',
    'Legends and imagination': 'Greek mythology|Norse mythology|Indian mythology|Chinese folklore|African folktales|Japanese folklore|Ghost stories|Time travel|Alternate history|Future societies',
    'Human stories': 'Family secrets|Friendship|Betrayal|Unexpected kindness|Sacrifice|Revenge|School stories|Workplace comedy|Moral dilemmas|Psychological suspense',
}
TOPICS = [name for names in GROUPS.values() for name in names.split('|')]


def menu():
    lines = []
    start = 1
    for group, names in GROUPS.items():
        items = names.split('|')
        lines.append('**' + group + '**')
        lines.append(' · '.join(f'{i}. {topic}' for i, topic in enumerate(items, start)))
        start += len(items)
    return '\n\n'.join(lines)


def resolve(choice):
    key = choice.strip().rstrip('.').strip()
    if key.isdecimal():
        if not 1 <= int(key) <= len(TOPICS):
            raise ValueError('Select a listed number or give a custom topic.')
        return TOPICS[int(key)-1]
    if not key:
        raise ValueError('Choose a topic.')
    return next((t for t in TOPICS if t.casefold() == key.casefold()), key)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('choice', nargs='?')
    args = parser.parse_args()
    try:
        print(menu() if args.choice is None else resolve(args.choice))
    except ValueError as exc:
        parser.error(str(exc))
