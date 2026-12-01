/* Unit 1: be, a/an, plurals, this/that, countries, numbers, greetings */
BANKS[1] = (function () {
  var B = 'be: am / is / are', N = 'be: negative and questions', SA = 'Short answers', AN = 'a / an', PL = 'Plural nouns', TT = 'this / that / these / those', CN = 'Countries and nationalities', PR = 'Subject pronouns', CP = 'Capital letters', NU = 'Numbers', GR = 'Greetings', RD = 'Reading';
  var P1 = 'Hello! My name is Leila. I am 20 years old. I am from Morocco. I am a student. My brother is 15. He is not a student at my university. He is at school.';
  return [
    /* be: am / is / are */
    mcq(B, 'I ___ a student.', 'am', ['is', 'are'], 'Use "am" with I: I am.'),
    mcq(B, 'She ___ from Egypt.', 'is', ['am', 'are'], 'Use "is" with he, she and it.'),
    mcq(B, 'We ___ in class now.', 'are', ['is', 'am'], 'Use "are" with we, you and they.'),
    mcq(B, 'My brother ___ nineteen years old.', 'is', ['are', 'am'], '"My brother" = he, so we use "is".'),
    mcq(B, 'You ___ my friend.', 'are', ['is', 'am'], 'Use "are" with you.'),
    mcq(B, 'They ___ from Turkey.', 'are', ['is', 'am'], 'Use "are" with they.'),
    mcq(B, 'It ___ a big city.', 'is', ['am', 'are'], 'Use "is" with it.'),
    mcq(B, 'Mustafa and Ali ___ students.', 'are', ['is', 'am'], 'Two people = they, so we use "are".'),
    mcq(B, 'My name ___ Sara.', 'is', ['are', 'am'], '"My name" = it, so we use "is".'),
    gap(B, 'I ___ twenty years old.', 'am', 'Use "am" with I.'),
    mcq(B, 'The students ___ happy.', 'are', ['is', 'am'], '"The students" = they. Many students, so "are".'),
    mcq(B, 'He and I ___ friends.', 'are', ['is', 'am'], '"He and I" = we, so we use "are".'),
    gap(B, 'My mother ___ a teacher.', 'is', '"My mother" = she, so we use "is".'),
    /* be: negative and questions */
    gap(N, 'She ___ a teacher. (negative)', ['isn\'t', 'is not'], 'Negative with she: is not / isn\'t.'),
    gap(N, 'I ___ from Spain. (negative)', 'am not', 'With I we say "am not". We do not say "amn\'t".'),
    mcq(N, 'Which sentence is correct?', 'Are you a student?', ['Do you a student?', 'You are a student?', 'Is you a student?'], 'For questions with be, put "are" before the person: Are you...?'),
    mcq(N, '___ he from Egypt?', 'Is', ['Are', 'Am', 'Do'], 'Use "Is" with he, she and it.'),
    mcq(N, '___ they in the classroom?', 'Are', ['Is', 'Do', 'Does'], 'Use "Are" with they.'),
    mcq(N, 'Where ___ you from?', 'are', ['is', 'do', 'does'], 'Where + are + you. We use "are" with you.'),
    mcq(N, 'We ___ happy. (negative)', 'aren\'t', ['isn\'t', 'am not', 'don\'t'], '"aren\'t" = are not. It is used with we, you and they.'),
    gap(N, 'My parents ___ at home. (negative)', ['aren\'t', 'are not'], '"My parents" = they, so: are not / aren\'t.'),
    mcq(N, 'Which sentence is correct?', 'He isn\'t a doctor.', ['He not is a doctor.', 'He don\'t a doctor.', 'He amn\'t a doctor.'], 'Negative with be: be + not. He is not = He isn\'t.'),
    ord(N, 'Are you from Egypt ?', 'In a question, "Are" comes first and the sentence starts with a capital letter.'),
    ord(N, 'She is not a doctor .', 'Negative: subject + is + not + noun.'),
    ord(N, 'What is your name ?', 'Question word first, then "is", then the subject.'),
    ord(N, 'How old are you ?', 'We ask age with: How old + are + you?'),
    ord(N, 'Where is your bag ?', 'Question word + is + subject.'),
    ord(N, 'I am not tired .', 'Negative with I: I + am + not.'),
    /* Short answers */
    mcq(SA, 'Are you a student? Yes, ___', 'I am.', ['I\'m.', 'I are.', 'I do.'], 'In a short "Yes" answer we do NOT shorten: Yes, I am. (not "Yes, I\'m")'),
    mcq(SA, 'Is she Turkish? No, ___', 'she isn\'t.', ['she doesn\'t.', 'she not.', 'she amn\'t.'], 'Use the same verb as the question: Is she...? No, she isn\'t.'),
    mcq(SA, 'Are they from Italy? Yes, ___', 'they are.', ['they is.', 'they do.', 'they does.'], 'Are they...? Yes, they are.'),
    mcq(SA, 'Is it a pen? ___', 'No, it isn\'t.', ['No, it doesn\'t.', 'No, it not.', 'No, it aren\'t.'], 'Is it...? No, it isn\'t.'),
    /* a / an */
    mcq(AN, 'I have ___ apple.', 'an', ['a'], 'Use "an" before a vowel sound (a, e, i, o, u). "apple" starts with the sound /a/.'),
    mcq(AN, 'She is ___ engineer.', 'an', ['a'], '"engineer" starts with a vowel sound, so we use "an".'),
    mcq(AN, 'He is ___ doctor.', 'a', ['an'], '"doctor" starts with a consonant sound, so we use "a".'),
    mcq(AN, 'It is ___ umbrella.', 'an', ['a'], '"umbrella" starts with a vowel sound, so we use "an".'),
    mcq(AN, 'This is ___ university.', 'a', ['an'], '"university" starts with the sound /yoo/. This is a consonant sound, so we use "a".'),
    mcq(AN, 'I have ___ orange.', 'an', ['a'], '"orange" starts with a vowel sound, so we use "an".'),
    mcq(AN, 'She has ___ new phone.', 'a', ['an'], '"new" starts with a consonant sound, so we use "a".'),
    /* Plural nouns */
    mcq(PL, 'one book, two ___', 'books', ['bookes', 'bookies'], 'Most nouns: add -s.'),
    mcq(PL, 'one box, two ___', 'boxes', ['boxs', 'boxies'], 'Nouns ending in -x, -s, -ch, -sh: add -es.'),
    mcq(PL, 'one city, two ___', 'cities', ['citys', 'cityes'], 'Consonant + y: change y to -ies.'),
    mcq(PL, 'one man, two ___', 'men', ['mans', 'mens'], 'Irregular plural: man - men.'),
    mcq(PL, 'one child, two ___', 'children', ['childs', 'childrens'], 'Irregular plural: child - children.'),
    mcq(PL, 'one bus, three ___', 'buses', ['buss', 'busies'], 'Nouns ending in -s: add -es.'),
    mcq(PL, 'one woman, two ___', 'women', ['womans', 'womens'], 'Irregular plural: woman - women.'),
    mcq(PL, 'one baby, two ___', 'babies', ['babys', 'babyes'], 'Consonant + y: change y to -ies.'),
    mcq(PL, 'one watch, three ___', 'watches', ['watchs', 'watchies'], 'Nouns ending in -ch: add -es.'),
    /* this / that / these / those */
    mcq(TT, '___ is my book. (the book is here, near me)', 'This', ['That', 'These', 'Those'], 'One thing + near = this.'),
    mcq(TT, '___ is my teacher. (the teacher is over there, far from me)', 'That', ['This', 'These', 'Those'], 'One thing + far = that.'),
    mcq(TT, '___ are my keys. (the keys are here, near me)', 'These', ['This', 'That', 'Those'], 'Many things + near = these.'),
    mcq(TT, '___ are my friends. (the friends are over there)', 'Those', ['This', 'That', 'These'], 'Many things + far = those.'),
    mcq(TT, 'Look at ___ pens here!', 'these', ['this', 'that', 'those'], '"pens" is plural and "here" means near: these.'),
    mcq(TT, 'Is ___ your bag over there?', 'that', ['this', 'these', 'those'], '"bag" is one thing and "over there" means far: that.'),
    /* Countries and nationalities */
    mcq(CN, 'She is from Italy. She is ___.', 'Italian', ['Italy', 'Italia'], 'The country is Italy. The nationality is Italian.'),
    mcq(CN, 'He is from Egypt. He is ___.', 'Egyptian', ['Egypt', 'Egyptish'], 'Egypt = country. Egyptian = nationality.'),
    mcq(CN, 'Mehmet is from Turkey. He is ___.', 'Turkish', ['Turkey', 'Turkian'], 'Turkey = country. Turkish = nationality (and language).'),
    mcq(CN, 'They are from Germany. They are ___.', 'German', ['Germany', 'Germans'], 'Germany = country. German = nationality.'),
    gap(CN, 'I\'m from Spain. I\'m ___.', 'Spanish', 'Spain = country. Spanish = nationality.'),
    gap(CN, 'My friend is from France. He is ___.', 'French', 'France = country. French = nationality.'),
    mcq(CN, 'Which one is a nationality?', 'American', ['England', 'Japan', 'Brazil'], '"American" is a nationality. The others are countries.'),
    /* Subject pronouns */
    mcq(PR, 'Sara is my sister. ___ is a nurse.', 'She', ['He', 'It', 'They'], 'Sara is a girl, so we use "she".'),
    mcq(PR, 'My brother and I are students. ___ are in the same class.', 'We', ['They', 'You', 'I'], '"My brother and I" = we.'),
    mcq(PR, 'Ali and Omar are friends. ___ are from Cairo.', 'They', ['We', 'You', 'He'], 'Two people (not me) = they.'),
    mcq(PR, 'The book is on the desk. ___ is red.', 'It', ['She', 'He', 'They'], 'One thing = it.'),
    mcq(PR, 'Mustafa is a student. ___ is nineteen.', 'He', ['She', 'It', 'They'], 'Mustafa is a boy, so we use "he".'),
    /* Capital letters */
    mcq(CP, 'Which sentence is correct?', 'My name is Mustafa.', ['my name is mustafa.', 'my name is Mustafa.', 'My name is mustafa.'], 'A sentence starts with a capital letter. Names start with a capital letter too.'),
    mcq(CP, 'Which sentence is correct?', 'I am from Egypt.', ['i am from Egypt.', 'I am from egypt.', 'i am from egypt.'], '"I" is always a capital letter. Countries start with a capital letter.'),
    mcq(CP, 'Which sentence is correct?', 'Where are you from?', ['where are you from?', 'Where are you from.', 'Where are you from!'], 'A question starts with a capital letter and ends with a question mark.'),
    ord(CP, 'My name is Sara .', 'Start with a capital letter and end with a full stop.'),
    ord(CP, 'I am from Turkey .', '"I" and "Turkey" both start with a capital letter.'),
    /* Numbers */
    mcq(NU, 'How do we write 15?', 'fifteen', ['fifthteen', 'fiveteen'], '15 = fifteen. Be careful: it is not "fiveteen".'),
    mcq(NU, 'How do we write 13?', 'thirteen', ['threeteen', 'thirten'], '13 = thirteen.'),
    mcq(NU, 'How do we write 40?', 'forty', ['fourty', 'fortty'], '40 = forty. There is no "u" in forty.'),
    mcq(NU, 'Which one is 80?', 'eighty', ['eighteen', 'eightty'], '80 = eighty. 18 = eighteen.'),
    gap(NU, 'Write the number in words: 20', 'twenty', '20 = twenty.'),
    gap(NU, 'Write the number in words: 12', 'twelve', '12 = twelve.'),
    /* Greetings */
    mcq(GR, '"Nice to meet you." Answer:', 'Nice to meet you, too.', ['Thank you.', 'I\'m fine, thanks.', 'Goodbye.'], 'When we meet someone: "Nice to meet you." - "Nice to meet you, too."'),
    mcq(GR, '"How are you?" Answer:', 'I\'m fine, thank you.', ['I\'m Mustafa.', 'I\'m nineteen.', 'I\'m from Egypt.'], '"How are you?" asks about your feelings.'),
    mcq(GR, '"What\'s your name?" Answer:', 'My name is Ali.', ['I\'m fine.', 'I\'m from Turkey.', 'Nice to meet you.'], '"What\'s your name?" asks for your name.'),
    mcq(GR, 'It is 8 pm. We say "Good ___".', 'evening', ['morning', 'afternoon'], 'We say "Good evening" after about 6 pm.'),
    /* Reading */
    tf(RD, P1, 'Leila is from Morocco.', true, 'The text says: "I am from Morocco."'),
    tf(RD, P1, 'Leila is 15 years old.', false, 'Leila is 20. Her brother is 15.'),
    tf(RD, P1, 'Leila is a student.', true, 'The text says: "I am a student."'),
    tf(RD, P1, 'Leila\'s brother is a university student.', false, 'He is at school. He is not a student at her university.')
  ];
})();
