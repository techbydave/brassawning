// Twelve starting points. The businesses are made up, and there are no reviews, awards or statistics in any of them,
// so nothing false is left behind when a real owner's words go in. Prices are samples.
const i = (title, body, x = {}) => ({ title, body, ...x });
const S = (type, x) => ({ type, ...x });
export const CATEGORIES = ['All', 'Food and stays', 'Shops', 'Services', 'Apps and software', 'Creative', 'Events'];

export const TEMPLATES = [
  { id: 'lakehouse', cat: 'Food and stays', label: 'Lakeside inn', note: 'Picture opens to full screen as you scroll', page: {
    name: 'Tern Bay', theme: 'lakehouse', cta: 'Book a stay', tagline: 'A small inn on the quiet side of the lake.', email: 'stay@example.com', sections: [
      S('hero', { layout: 'window', title: 'Wake up beside the water', body: 'Nine rooms, one long dock and breakfast whenever you come downstairs.', cta: 'Check dates', art: 'sail', v: 0 }),
      S('statement', { text: 'We took out the televisions, kept the wood stove, and put a chair at every window that faces the lake.', note: 'The inn is open from May to the end of October.' }),
      S('rail', { title: 'Pick a room', items: [i('The Boathouse', 'Ground floor, with its own door to the dock.', { meta: '$240', art: 'sail', v: 2 }), i('Ridge Room', 'Top of the house, facing the hills.', { meta: '$210', art: 'hills', v: 1 }), i('The Bath Room', 'A deep tub under the skylight.', { meta: '$225', art: 'bath', v: 0 }), i('Garden Single', 'A quiet room for one, over the herb beds.', { meta: '$150', art: 'plant', v: 3 })] }),
      S('feature', { title: 'Breakfast has no closing time', body: 'Eggs from up the road, bread from our oven and coffee on until the last person is awake.', art: 'cup', v: 1 }),
      S('list', { title: 'Out on the water', items: [i('Canoes and kayaks', 'Take one from the rack, any time of day', { meta: 'Included' }), i('Sunset sail', 'Two hours, up to six people', { meta: '$45 each' }), i('Fishing with Marcel', 'He knows where they are and will not tell you', { meta: '$80' })] }),
      S('faq', { title: 'Before you pack', items: [i('Can I bring my dog?', 'Yes, in the Boathouse and the Garden Single.'), i('How do I get here without a car?', 'Take the bus to the village. We pick guests up from the stop.'), i('Can I cancel?', 'Up to seven days before you arrive, for a full refund.')] }),
      S('contact', { title: 'Stay a while', body: 'Tell us your dates and how many people are coming.', cta: 'Ask about dates' })] } },

  { id: 'nightmarket', cat: 'Events', label: 'Music festival', note: 'Huge type, line-up list, moving banner', page: {
    name: 'Low Tide', theme: 'nightmarket', cta: 'Get tickets', tagline: 'Two nights of loud music by the harbour.', email: 'hello@example.com', sections: [
      S('hero', { layout: 'giant', title: 'Dance until the tide comes in', body: 'Two nights, three stages and one very patient ferry. August 14 and 15 at the old harbour.', cta: 'Get tickets', cta2: 'See the line-up', art: 'stage', v: 2 }),
      S('ticker', { items: ['Live bands', 'Vinyl sets', 'Night market', 'Silent disco', 'Late ferry'] }),
      S('list', { title: 'Friday night', items: [i('Gates and food stalls', 'Harbour entrance', { meta: '5 pm' }), i('Paper Lanterns', 'Main stage', { meta: '7 pm' }), i('Cousin Radio', 'Warehouse', { meta: '8:30 pm' }), i('The Slow Ferries', 'Main stage', { meta: '10 pm' }), i('Vinyl until late', 'Container bar', { meta: '11:30 pm' })] }),
      S('stack', { title: 'Three stages', items: [i('Main stage', 'Open air, facing the water. Bring a layer for after dark.', { art: 'stage', v: 1 }), i('Warehouse', 'Low ceiling, big speakers, no phones on the floor.', { art: 'mic', v: 3 }), i('Container bar', 'Records only. Bring one and we might play it.', { art: 'record', v: 0 })] }),
      S('plans', { title: 'Tickets', items: [i('One night', 'Friday or Saturday.', { meta: '$65', points: ['All three stages', 'Entry until 9 pm'], cta: 'Pick a night' }), i('Both nights', 'The whole thing.', { meta: '$110', points: ['All three stages', 'Come and go as you like', 'Late ferry included'], cta: 'Get both nights' }), i('With a tent', 'Both nights and a pitch.', { meta: '$150', points: ['Everything in both nights', 'Campsite ten minutes away', 'Hot showers'], cta: 'Book a pitch' })] }),
      S('contact', { title: 'Play or trade with us', body: 'Bands, food stalls and volunteers, write to us here.', cta: 'Send it over' })] } },

  { id: 'blueprint', cat: 'Apps and software', label: 'Software product', note: 'Tidy grid, numbered set-up, plans', page: {
    name: 'Tallyroom', theme: 'blueprint', cta: 'Start free', tagline: 'Stock counts for shops with more shelves than staff.', email: 'team@example.com', sections: [
      S('hero', { layout: 'split', title: 'Know what is on every shelf', body: 'Tallyroom counts stock as you sell, warns you before you run out and writes the order for you.', cta: 'Start free', cta2: 'See how it works', art: 'screen', v: 2 }),
      S('grid', { title: 'Less counting, fewer surprises', items: [i('One live count', 'Every sale, return and delivery changes the same number, in the shop and online.', { art: 'nodes', v: 1 }), i('Low stock warnings', 'You choose the level. We tell you the day you reach it.'), i('Orders that write themselves', 'Check the list, change what you like and send it.'), i('Works on a phone', 'Scan with the camera. No special hardware.'), i('Separate logins', 'Staff count. Owners see the costs.')] }),
      S('steps', { title: 'Set up in an afternoon', items: [i('Bring in your products', 'Upload a spreadsheet, or connect the till you already use.'), i('Count once', 'Walk the shelves with your phone. Tallyroom remembers where you stopped.'), i('Open the shop', 'From here the count keeps itself, and you check it when you feel like it.')] }),
      S('feature', { title: 'See the slow sellers', body: 'A plain chart shows what has not moved in a month, and how much money is sitting in it.', art: 'screen', v: 0, flip: true }),
      S('plans', { title: 'Pay for the shop, not the seats', items: [i('Corner', 'For one small shop.', { meta: '$0', per: 'a month', points: ['Up to 200 products', 'One location'], cta: 'Start free' }), i('High street', 'For a busy one.', { meta: '$29', per: 'a month', points: ['Unlimited products', 'Three locations', 'Automatic orders'], cta: 'Try it for a month' }), i('Chain', 'For four or more.', { meta: '$79', per: 'a month', points: ['Unlimited locations', 'Transfers between shops', 'Phone support'], cta: 'Talk to us' })] }),
      S('faq', { title: 'Good questions', items: [i('Do I need a barcode scanner?', 'No. The camera on your phone is enough.'), i('Can I leave with my data?', 'Yes. Download everything as a spreadsheet whenever you like.'), i('What if the internet goes down?', 'Keep counting. It catches up when you are back online.')] }),
      S('contact', { title: 'See it with your own shelves', body: 'Send us a note and we will set up a demo with your products in it.', cta: 'Book a demo' })] } },

  { id: 'chalk', cat: 'Services', label: 'Gym', note: 'Loud capitals, class times, stacking cards', page: {
    name: 'Iron Parish', theme: 'chalk', cta: 'Try a class', tagline: 'Strength classes for people who thought they hated gyms.', email: 'train@example.com', sections: [
      S('hero', { layout: 'giant', title: 'Lift heavy things with nice people', body: 'Small classes, real coaching and no mirrors. Your first one is free.', cta: 'Try a free class', cta2: 'Class times', art: 'barbell', v: 1 }),
      S('list', { title: 'This week', items: [i('Barbell basics', 'Monday and Wednesday', { meta: '6:30 am' }), i('Lunch lift', 'Tuesday and Thursday', { meta: '12:15 pm' }), i('Heavy hour', 'Monday to Thursday', { meta: '6 pm' }), i('Run club', 'Saturday, from the front door', { meta: '9 am' })] }),
      S('ticker', { items: ['Squat', 'Press', 'Pull', 'Carry', 'Rest'] }),
      S('stack', { title: 'How we train', items: [i('Ten to a class', 'A coach sees every lift you do, and knows your name by the second week.', { art: 'runner', v: 1 }), i('A plan on the wall', 'Every six weeks has a goal. You always know what today is for.', { art: 'barbell', v: 3 }), i('Rest is on the list', 'We will tell you to go home. Listen to us.', { art: 'moon', v: 1 })] }),
      S('plans', { title: 'Join', items: [i('Drop in', 'One class.', { meta: '$22', points: ['Any class', 'No sign-up'], cta: 'Book one' }), i('Three a week', 'What most people pick.', { meta: '$140', per: 'a month', points: ['Twelve classes', 'A check-in every six weeks', 'Pause any time'], cta: 'Start this month' }), i('Every day', 'All of it.', { meta: '$185', per: 'a month', points: ['Unlimited classes', 'Open gym', 'Pause any time'], cta: 'Go all in' })] }),
      S('contact', { title: 'First one is free', body: 'Tell us a bit about you, and any injuries we should know about.', cta: 'Claim my free class' })] } },

  { id: 'bordeaux', cat: 'Shops', label: 'Fashion label', note: 'Cards fan out, sideways collection', page: {
    name: 'Maren Voss', theme: 'bordeaux', cta: 'Visit the shop', tagline: 'Clothes cut in small numbers and made to be mended.', email: 'studio@example.com', sections: [
      S('hero', { layout: 'fan', title: 'Eleven pieces for a long winter', body: 'One coat, two bags and everything you wear between them.', cta: 'See the collection', arts: ['shirt', 'bag', 'coat', 'frame', 'shirt'], art: 'coat' }),
      S('statement', { text: 'We make each piece once a year. When the cloth is gone, we start thinking about the next one.' }),
      S('rail', { title: 'The winter pieces', items: [i('Long coat', 'Boiled wool, horn buttons.', { meta: '$620', art: 'coat', v: 0 }), i('Market bag', 'Vegetable-tanned leather.', { meta: '$280', art: 'bag', v: 1 }), i('Striped knit', 'Heavy cotton, dropped shoulder.', { meta: '$190', art: 'shirt', v: 2 }), i('Evening coat', 'The long coat, in oxblood.', { meta: '$640', art: 'coat', v: 3 }), i('Small bag', 'Keys, cards, one good lipstick.', { meta: '$160', art: 'bag', v: 2 })] }),
      S('feature', { title: 'Mended for free, for good', body: 'Bring back anything we made. We sew the button, patch the elbow and send it home.', art: 'type', v: 1, flip: true }),
      S('contact', { title: 'Come and try it on', body: 'Fittings are by appointment, with tea.', cta: 'Ask for a fitting' })] } },

  { id: 'trattoria', cat: 'Food and stays', label: 'Restaurant', note: 'Menu with prices, table request', page: {
    name: 'Nonna Verde', theme: 'trattoria', cta: 'Book a table', tagline: 'A vegetable-first kitchen with a very good bread oven.', email: 'table@example.com', sections: [
      S('hero', { layout: 'split', title: 'Dinner starts in the garden', body: 'We cook what was picked this morning, over fire, for as long as it lasts.', cta: 'Book a table', cta2: 'Read the menu', art: 'bowl', v: 2 }),
      S('list', { title: 'Tonight', note: 'Tell us about allergies when you book.', items: [i('Charred leeks', 'Hazelnuts, soft egg, brown butter', { meta: '$16' }), i('Tomatoes on toast', 'Yesterday\u2019s bread, today\u2019s tomatoes', { meta: '$14' }), i('Handkerchief pasta', 'Basil, green beans, potato', { meta: '$24' }), i('Whole roast cauliflower', 'For two, with lemon and capers', { meta: '$38' }), i('Olive oil cake', 'Sour cream, whatever fruit is best', { meta: '$12' })] }),
      S('feature', { title: 'Forty rows, two streets away', body: 'Our garden sits behind the school. The menu changes when it does, which is most days.', art: 'plant', v: 0 }),
      S('stack', { title: 'Bring people', items: [i('The long table', 'Seats sixteen, under the fig tree, from May to September.', { art: 'fruit', v: 2 }), i('Sunday bread class', 'Two hours, floury hands, and a loaf to take home.', { art: 'cup', v: 1 }), i('We cook at yours', 'Weddings, birthdays and long lunches of up to eighty.', { art: 'bowl', v: 3 })] }),
      S('contact', { title: 'Save me a seat', body: 'Give us a day, a time and how many of you are hungry.', cta: 'Ask for a table' })] } },

  { id: 'concrete', cat: 'Creative', label: 'Architecture studio', note: 'Quiet and spacious, project gallery', page: {
    name: 'Haddon Pike', theme: 'concrete', cta: 'Start a project', tagline: 'Buildings that use less and last longer.', email: 'office@example.com', sections: [
      S('hero', { layout: 'window', title: 'Houses that sit still', body: 'We design homes, schools and small public buildings.', cta: 'See the work', art: 'stairs', v: 1 }),
      S('rail', { title: 'Selected work', items: [i('Stair House', 'A family home on a steep lot.', { meta: 'Built', art: 'stairs', v: 0 }), i('Two Towers Court', 'Sixty rental homes around a garden.', { meta: 'On site', art: 'towers', v: 1 }), i('The Low School', 'One storey, nine classrooms, no corridors.', { meta: 'Built', art: 'house', v: 2 }), i('Reading Chair', 'Furniture for the library next door.', { meta: 'Made', art: 'chair', v: 3 })] }),
      S('statement', { text: 'The greenest wall is the one already standing. We ask what can stay before we draw anything new.' }),
      S('steps', { title: 'How a project goes', items: [i('Walk the site', 'We visit twice, once in bad weather.'), i('Draw three ideas', 'Rough, quick and honest about the cost of each.'), i('Get it approved', 'We prepare the drawings and speak to the city for you.'), i('Stay until it is finished', 'We are on site every week until you have the keys.')] }),
      S('contact', { title: 'Tell us about the site', body: 'An address and a few sentences is plenty to begin with.', cta: 'Start the conversation' })] } },

  { id: 'dusk', cat: 'Apps and software', label: 'Phone app', note: 'Soft colours, app launch', page: {
    name: 'Hushling', theme: 'dusk', cta: 'Join the list', tagline: 'The app that wants you to put it down.', email: 'hi@example.com', sections: [
      S('hero', { layout: 'split', title: 'Put the day to bed', body: 'Hushling dims your phone, reads you something dull and then gets out of the way.', cta: 'Join the list', cta2: 'What it does', art: 'phone', v: 2 }),
      S('ticker', { items: ['Slow stories', 'Rain on tents', 'Dimmer screens', 'No streaks', 'No badges'] }),
      S('stack', { title: 'Three quiet things', items: [i('It gets darker', 'From nine o\u2019clock your screen fades a little every few minutes. You will hardly notice.', { art: 'moon', v: 3 }), i('It tells boring stories', 'Train timetables, soup recipes, the history of gravel. Read very slowly.', { art: 'book', v: 1 }), i('It stops', 'When your phone has been still for ten minutes, everything switches off.', { art: 'phone', v: 0 })] }),
      S('statement', { text: 'No streaks. No scores. If you forget to open it, that means it worked.' }),
      S('faq', { title: 'While you wait', items: [i('When does it come out?', 'Put your launch date here.'), i('What will it cost?', 'The stories are free. A yearly plan adds new ones each week.'), i('Does it listen to me?', 'No. It only uses the movement sensor, and nothing leaves your phone.')] }),
      S('contact', { title: 'Be early to bed', body: 'Leave your email and we will write once, when it is ready.', cta: 'Add me to the list' })] } },

  { id: 'skyline', cat: 'Services', label: 'Real estate', note: 'Homes gallery, clear steps', page: {
    name: 'Porchlight', theme: 'skyline', cta: 'Book a call', tagline: 'Independent help for people buying and selling homes.', email: 'keys@example.com', sections: [
      S('hero', { layout: 'giant', title: 'Find the street, then the house', body: 'We start with how you want to live, and look at homes second.', cta: 'Book a call', cta2: 'Homes this week', art: 'house', v: 0 }),
      S('rail', { title: 'Homes this week', items: [i('Blue door on Alder', 'Three bedrooms, deep garden.', { meta: '$849,000', art: 'door', v: 1 }), i('Corner tower, ninth floor', 'Two bedrooms, light on both sides.', { meta: '$615,000', art: 'towers', v: 2 }), i('The hill house', 'Four bedrooms and a workshop.', { meta: '$1.1M', art: 'house', v: 3 }), i('Lane cottage', 'One bedroom, a stove and a pear tree.', { meta: '$480,000', art: 'plant', v: 0 })] }),
      S('steps', { title: 'What happens when you call', items: [i('We talk for half an hour', 'Budget, commute, schools and the things you will not give up.'), i('We walk the area', 'On foot, on a weekday, at the time you would come home.'), i('You see five homes, not fifty', 'Each one with notes on what we would worry about.'), i('We do the arguing', 'Offers, inspections and paperwork, explained in plain words.')] }),
      S('feature', { title: 'Selling? Start with the light', body: 'We clear, paint and photograph before the sign goes up, and tell you which jobs are not worth doing.', art: 'key', v: 1, flip: true }),
      S('contact', { title: 'Where would you like to live?', body: 'Send a neighbourhood and a rough budget. We will reply with honest first thoughts.', cta: 'Send my wish list' })] } },

  { id: 'puddle', cat: 'Services', label: 'Pet grooming', note: 'Friendly and round, prices and booking', page: {
    name: 'Mudlark', theme: 'puddle', cta: 'Book a bath', tagline: 'Baths, trims and treats for dogs of every size.', email: 'woof@example.com', sections: [
      S('hero', { layout: 'giant', title: 'Dirty dogs, come on in', body: 'Warm water, patient hands and a biscuit at the end. Nervous dogs get the quiet room.', cta: 'Book a bath', cta2: 'See prices', art: 'dog', v: 0 }),
      S('grid', { title: 'What your dog gets', items: [i('A proper bath', 'Two washes, a towel hug and a cool dryer. Never a cage dryer.', { art: 'bath', v: 2 }), i('One groomer', 'The same person from hello to home time.'), i('The quiet room', 'Low light and no other dogs, for the worriers.'), i('A photo', 'We send you one when they are ready.')] }),
      S('list', { title: 'Prices', items: [i('Wash and dry', 'Small to large dogs', { meta: 'from $40' }), i('Full groom', 'Bath, cut, ears and nails', { meta: 'from $75' }), i('Puppy hello', 'A short, gentle first visit', { meta: '$30' }), i('Nails only', 'No appointment needed', { meta: '$15' })] }),
      S('feature', { title: 'Tired is a good sign', body: 'Add half an hour in the yard before the bath. They sleep well, and so do you.', art: 'ball', v: 1 }),
      S('faq', { title: 'People ask', items: [i('My dog hates water. Can you help?', 'Often, yes. We go slowly, and we stop if it is too much.'), i('How long does it take?', 'About an hour for a wash and two for a full groom.'), i('Do you take cats?', 'We admire them from a distance.')] }),
      S('contact', { title: 'Tell us about your dog', body: 'Name, size, and anything that scares them.', cta: 'Ask for a time' })] } },

  { id: 'kiln', cat: 'Shops', label: 'Maker\u2019s shop', note: 'Handmade goods, classes', page: {
    name: 'Clay Weather', theme: 'kiln', cta: 'Visit the studio', tagline: 'Pots for daily use, thrown in small batches.', email: 'studio@example.com', sections: [
      S('hero', { layout: 'fan', title: 'Pots that like being used', body: 'Mugs, bowls and jugs for people who leave the dishes until morning.', cta: 'See this batch', arts: ['cup', 'plant', 'pots', 'bowl', 'cup'], art: 'pots' }),
      S('feature', { title: 'Every glaze is a small gamble', body: 'We mix our own from ash and local clay. No two firings agree, and we have stopped asking them to.', art: 'pots', v: 1 }),
      S('rail', { title: 'From the last firing', items: [i('Morning mug', 'Holds a generous coffee.', { meta: '$38', art: 'cup', v: 1 }), i('Soup bowl', 'Wide, deep, stacks well.', { meta: '$44', art: 'bowl', v: 2 }), i('Stem jar', 'Looks good empty.', { meta: '$72', art: 'pots', v: 0 }), i('Plant pot', 'With a saucer that fits.', { meta: '$56', art: 'plant', v: 3 })] }),
      S('steps', { title: 'Come and make one', items: [i('Thursday, throw', 'Two hours at the wheel. Wear something you do not love.'), i('Next Thursday, trim', 'Tidy the foot and choose a glaze.'), i('Three weeks later, collect', 'We fire it twice and send you a message.')] }),
      S('contact', { title: 'Ask us for something', body: 'Custom sets take about eight weeks. Tell us what you eat from most.', cta: 'Send a request' })] } },

  { id: 'bubblegum', cat: 'Creative', label: 'Design studio', note: 'Poster colours, work that stacks', page: {
    name: 'Big Tuesday', theme: 'bubblegum', cta: 'Hire us', tagline: 'A design studio for brands that would like to be noticed.', email: 'hey@example.com', sections: [
      S('hero', { layout: 'giant', title: 'We make shy brands loud', body: 'Names, logos, packaging and websites, from a studio of four in one very pink room.', cta: 'Hire us', cta2: 'See the work', art: 'type', v: 0 }),
      S('stack', { title: 'Recent work', items: [i('Sour Club', 'A name, a label and a van for a pickle company.', { art: 'fruit', v: 1 }), i('Hold Music', 'Record sleeves for a label that only presses twelve-inch singles.', { art: 'record', v: 2 }), i('Second Shelf', 'Signs and a website for a bookshop with a ladder problem.', { art: 'book', v: 0 }), i('Sit', 'A catalogue that folds out into a chair-sized poster.', { art: 'chair', v: 3 })] }),
      S('ticker', { items: ['Names', 'Logos', 'Packaging', 'Websites', 'Posters'] }),
      S('statement', { text: 'If nobody disagrees about the logo in the first meeting, we did not go far enough.' }),
      S('list', { title: 'What it costs', items: [i('A name', 'Three weeks, thirty ideas, one winner', { meta: 'from $3,000' }), i('A whole brand', 'Name, logo, colours, type and rules', { meta: 'from $12,000' }), i('A website', 'Designed, written and built', { meta: 'from $8,000' })] }),
      S('contact', { title: 'Got something shy?', body: 'Tell us what it is and when you need it.', cta: 'Send the brief' })] } },
];
