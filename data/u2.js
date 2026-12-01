/* Unit 2: possessives, have got, family, describing people */
BANKS[2] = (function () {
  var PA = 'Possessive adjectives', PS = 'Possessive \'s', HG = 'have got', FM = 'Family words', DP = 'Describing people', RD = 'Reading';
  var P2 = 'This is my family. My father is 45. He is a taxi driver. He has got short grey hair and a beard. My mother is 42. She is a nurse. She hasn\'t got long hair. My brother Omar is 15. He is very funny. I have got a sister too. She is 10. She is quiet.';
  return [
    /* Possessive adjectives */
    mcq(PA, 'I have a sister. ___ name is Lina.', 'My', ['Me', 'I', 'Mine'], 'My = belongs to me.'),
    mcq(PA, 'You have a car. ___ car is red.', 'Your', ['You', 'Yours', 'You\'re'], 'Your = belongs to you.'),
    mcq(PA, 'Ahmed is my friend. ___ father is a doctor.', 'His', ['Her', 'He', 'He\'s'], 'Ahmed is a boy, so we use "his".'),
    mcq(PA, 'Sara is my cousin. ___ brother is tall.', 'Her', ['His', 'She', 'Hers'], 'Sara is a girl, so we use "her".'),
    mcq(PA, 'We live in Istanbul. ___ flat is small.', 'Our', ['We', 'Us', 'Ours'], 'Our = belongs to us.'),
    mcq(PA, 'My parents are teachers. ___ school is big.', 'Their', ['They', 'Them', 'There'], 'Their = belongs to them. Do not mix it with "there".'),
    gap(PA, 'This is Sara. ___ mother is a nurse. (her / his)', 'Her', 'Sara is a girl, so we use "her".'),
    gap(PA, 'I like Tom. ___ sister is funny. (her / his)', 'His', 'Tom is a boy, so we use "his".'),
    mcq(PA, 'Mustafa is a student. ___ phone is new.', 'His', ['Her', 'My', 'Their'], 'Mustafa is a boy, so we use "his".'),
    mcq(PA, 'My sister has a bag. ___ bag is blue.', 'Her', ['His', 'Their', 'Our'], 'My sister is a girl, so we use "her".'),
    mcq(PA, 'Which sentence is correct?', 'It\'s our house.', ['It\'s ours house.', 'It\'s we house.', 'It\'s us house.'], 'Before a noun we use "our", not "ours".'),
    mcq(PA, 'Where is ___ bag? (I am asking about my own bag)', 'my', ['me', 'I', 'mine'], 'Before a noun we use "my".'),
    /* Possessive 's */
    mcq(PS, 'Which sentence is correct?', 'This is Ali\'s book.', ['This is Alis book.', 'This is Ali book.', 'This is Ali\'s\' book.'], 'One person: add \'s. Ali\'s book = the book of Ali.'),
    mcq(PS, 'the bag of my sister = my ___ bag', 'sister\'s', ['sisters', 'sisters\'', 'sister'], 'One sister: add \'s.'),
    mcq(PS, 'Jack and Paul are brothers. Which sentence is correct?', 'Jack and Paul\'s dad is a teacher.', ['Jack\'s and Paul\'s dad is a teacher.', 'Jacks and Pauls dad is a teacher.', 'Jack and Paul dad\'s is a teacher.'], 'They have one dad together, so we put one \'s at the end: Jack and Paul\'s dad.'),
    mcq(PS, 'Which sentence is correct?', 'My parents\' names are Sam and Susan.', ['My parent\'s names are Sam and Susan.', 'My parents names are Sam and Susan.', 'My parents\'s names are Sam and Susan.'], '"parents" is plural and already ends in -s, so we add only an apostrophe: parents\'.'),
    mcq(PS, 'This is my ___ car. (my mum has the car)', 'mum\'s', ['mums', 'mums\'', 'mum'], 'One person: add \'s.'),
    mcq(PS, 'Which sentence is correct?', 'My teacher\'s name is Lisa.', ['My teachers name is Lisa.', 'My teacher name is Lisa.', 'My teachers\' name is Lisa.'], 'One teacher: add \'s.'),
    /* have got */
    mcq(HG, 'I ___ a new phone.', 'have got', ['has got', 'haves got', 'am got'], 'Use "have got" with I, you, we and they.'),
    mcq(HG, 'She ___ brown eyes.', 'has got', ['have got', 'is got', 'haves got'], 'Use "has got" with he, she and it.'),
    mcq(HG, 'They ___ two cars.', 'have got', ['has got', 'are got', 'haves got'], 'Use "have got" with they.'),
    gap(HG, 'He ___ a car. (negative)', ['hasn\'t got', 'has not got'], 'Negative with he: has not got / hasn\'t got.'),
    gap(HG, 'We ___ a big house. (negative)', ['haven\'t got', 'have not got'], 'Negative with we: have not got / haven\'t got.'),
    mcq(HG, '___ you got a pen?', 'Have', ['Has', 'Do', 'Are'], 'Questions: Have + you + got...?'),
    mcq(HG, '___ she got a sister?', 'Has', ['Have', 'Does', 'Is'], 'Questions with she: Has + she + got...?'),
    mcq(HG, 'Which sentence is correct?', 'He has got a big family.', ['He have got a big family.', 'He is got a big family.', 'He has a got big family.'], 'He, she, it + has got.'),
    gap(HG, 'Tom ___ got three children.', 'has', 'Tom = he, so we use "has got".'),
    mcq(HG, 'Have you got a brother? Yes, ___', 'I have.', ['I do.', 'I am.', 'I has.'], 'Short answer: Yes, I have. / No, I haven\'t.'),
    mcq(HG, 'Has Sara got a dog? No, ___', 'she hasn\'t.', ['she doesn\'t.', 'she isn\'t.', 'she haven\'t.'], 'Short answer: No, she hasn\'t.'),
    ord(HG, 'Have you got a pen ?', 'Question: Have + subject + got + noun.'),
    ord(HG, 'She has got long hair .', 'Positive: subject + has got + noun.'),
    ord(HG, 'I haven\'t got a car .', 'Negative: subject + haven\'t got + noun.'),
    ord(HG, 'Has he got a brother ?', 'Question with he: Has + he + got...?'),
    mcq(HG, 'Which sentence is correct?', 'Ali has two brothers.', ['Ali his two brothers.', 'Ali have two brothers.', 'Ali has two brother.'], '"has" is a verb (he has). "his" means "belongs to him" (his book). Two brothers = plural.'),
    /* Family words */
    mcq(FM, 'Your mother\'s mother is your ___.', 'grandmother', ['aunt', 'sister', 'cousin'], 'Grandmother = the mother of your mother or father.'),
    mcq(FM, 'Your father\'s brother is your ___.', 'uncle', ['cousin', 'grandfather', 'brother'], 'Uncle = the brother of your mother or father.'),
    mcq(FM, 'Your aunt\'s children are your ___.', 'cousins', ['sisters', 'uncles', 'parents'], 'Cousins = the children of your aunt or uncle.'),
    mcq(FM, 'Your mother and father are your ___.', 'parents', ['cousins', 'grandparents', 'children'], 'Parents = mother and father.'),
    mcq(FM, 'Your parents\' other daughter is your ___.', 'sister', ['aunt', 'cousin', 'mother'], 'A sister is a girl with the same parents as you.'),
    mcq(FM, 'Your father\'s father is your ___.', 'grandfather', ['uncle', 'brother', 'son'], 'Grandfather = the father of your mother or father.'),
    mcq(FM, 'Your mother\'s husband is your ___.', 'father', ['uncle', 'brother', 'son'], 'Your mother\'s husband = your father.'),
    mcq(FM, 'Your uncle\'s wife is your ___.', 'aunt', ['sister', 'cousin', 'mother'], 'Aunt = the sister of your parent, or the wife of your uncle.'),
    mcq(FM, 'Your son and daughter are your ___.', 'children', ['parents', 'cousins', 'brothers'], 'Children = sons and daughters.'),
    gap(FM, 'My father\'s sister is my ___.', 'aunt', 'Aunt = the sister of your mother or father.'),
    /* Describing people */
    mcq(DP, 'She has got long, curly ___.', 'hair', ['skin', 'beard', 'glasses'], 'We say long hair, short hair, curly hair.'),
    mcq(DP, 'My grandfather has got grey hair and he is very ___.', 'thin', ['straight', 'light', 'blue'], 'We can say a person is thin (not fat).'),
    mcq(DP, 'My brother is very tall but I\'m ___.', 'short', ['brown', 'curly', 'blue'], 'The opposite of tall is short.'),
    mcq(DP, 'The opposite of "happy" is ___.', 'sad', ['funny', 'noisy', 'friendly'], 'happy - sad.'),
    mcq(DP, 'Tim makes all his friends laugh. He is ___.', 'funny', ['quiet', 'serious', 'messy'], 'A funny person makes people laugh.'),
    mcq(DP, 'Sally loves talking to people. She is ___ to everyone.', 'friendly', ['serious', 'unfriendly', 'quiet'], 'A friendly person is nice to other people.'),
    mcq(DP, 'Our teacher never smiles. He is quite ___.', 'serious', ['funny', 'happy', 'noisy'], 'A serious person does not smile or joke much.'),
    mcq(DP, 'My sister plays loud music. She is very ___.', 'noisy', ['quiet', 'serious', 'messy'], 'A noisy person or place makes a lot of sound.'),
    mcq(DP, 'His room is untidy. It is very ___.', 'messy', ['quiet', 'noisy', 'funny'], 'Messy = not clean and not in order.'),
    mcq(DP, 'My cousin is never sad. He is a really ___ person.', 'happy', ['serious', 'quiet', 'messy'], 'Happy = not sad.'),
    mcq(DP, 'That man has got a beard. Where is a beard?', 'On his face', ['On his hands', 'On his feet', 'On his head'], 'A beard is the hair on a man\'s face.'),
    mcq(DP, 'Which sentence is correct?', 'She is tall and she has got blue eyes.', ['She has tall and she is blue eyes.', 'She is got tall and blue eyes.', 'She have got tall and blue eyes.'], 'is + adjective (She is tall). has got + noun (has got blue eyes).'),
    /* Reading */
    tf(RD, P2, 'The father is a taxi driver.', true, 'The text says: "He is a taxi driver."'),
    tf(RD, P2, 'The mother has got long hair.', false, 'The text says: "She hasn\'t got long hair."'),
    tf(RD, P2, 'Omar is very serious.', false, 'The text says Omar is very funny.'),
    tf(RD, P2, 'The writer has got a sister.', true, 'The text says: "I have got a sister too."'),
    tf(RD, P2, 'The father has got a beard.', true, 'The text says: "He has got short grey hair and a beard."')
  ];
})();
