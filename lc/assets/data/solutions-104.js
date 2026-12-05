/* 章节 104 题解 */
window.OLC_SOLUTIONS = Object.assign(window.OLC_SOLUTIONS || {}, {
  'P5733': {
    points: ['case', 'string'],
    idea: '字符串中不含空格，直接读入后逐字符处理。若字符落在 a~z 之间，就用 c - 32 或 toupper 转成大写，其他字符原样输出。',
    code: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string s;
    cin >> s;
    for (char c : s) {
        if (c >= 'a' && c <= 'z') cout << (char)(c - 'a' + 'A');
        else cout << c;
    }
    cout << endl;
    return 0;
}`
  },
  'P1914': {
    points: ['char', 'string'],
    idea: '先读入移动位数 n，再读入只含小写字母的原文。对每个字母用 (c - a + n) % 26 映射回字母表，即可处理 z 之后回到 a 的循环。n 可能为 26，取模后相当于不移动。',
    code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    int n;
    string s;
    cin >> n >> s;
    for (char c : s) {
        cout << (char)('a' + (c - 'a' + n) % 26);
    }
    cout << endl;
    return 0;
}`
  },
  'P1125': {
    points: ['count', 'char'],
    idea: '统计每个出现过的字母次数，得到最大值 maxn 和最小值 minn（只统计出现过的字母）。判断 maxn - minn 是否为质数：0 和 1 不是质数。是则输出 Lucky Word 与该差值，否则输出 No Answer 和 0。',
    code: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string s;
    cin >> s;
    int cnt[26] = {0};
    for (char c : s) cnt[c - 'a']++;
    int mx = 0, mn = 1000;
    for (int i = 0; i < 26; i++) {
        if (cnt[i] > 0) {
            mx = max(mx, cnt[i]);
            mn = min(mn, cnt[i]);
        }
    }
    int d = mx - mn;
    bool prime = (d >= 2);
    for (int i = 2; i * i <= d; i++) {
        if (d % i == 0) { prime = false; break; }
    }
    if (prime) cout << "Lucky Word" << endl << d << endl;
    else cout << "No Answer" << endl << 0 << endl;
    return 0;
}`
  },
  'P1957': {
    points: ['parse', 'string'],
    idea: '每行可能带运算类型字母，也可能只有两个运算数，此时沿用上一行的类型。用 getline 读整行再拆 token，若首字符是 a/b/c 就更新类型，否则首 token 就是第一个运算数。把完整算式拼成字符串，其长度就是答案，注意减法结果可能为负。',
    code: `#include <iostream>
#include <string>
#include <sstream>
using namespace std;

int main() {
    int n;
    cin >> n;
    cin.ignore(1000, '\\n');
    char op = 'a';
    for (int i = 0; i < n; i++) {
        string line;
        getline(cin, line);
        istringstream iss(line);
        string first;
        iss >> first;
        long long a, b;
        if (!first.empty() && first[0] >= 'a' && first[0] <= 'c') {
            op = first[0];
            iss >> a >> b;
        } else {
            a = stoll(first);
            iss >> b;
        }
        long long r;
        char sym;
        if (op == 'a') { r = a + b; sym = '+'; }
        else if (op == 'b') { r = a - b; sym = '-'; }
        else { r = a * b; sym = '*'; }
        string expr = to_string(a) + sym + to_string(b) + "=" + to_string(r);
        cout << expr << endl;
        cout << expr.size() << endl;
    }
    return 0;
}`
  },
  'P5015': {
    points: ['string', 'count'],
    idea: '标题中可能含空格，必须用 getline 读入整行。遍历每个字符，只统计不是空格、回车或换行的字符，累加得到有效字符数。',
    code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    int ans = 0;
    for (char c : s) {
        if (c != ' ' && c != '\\r' && c != '\\n') ans++;
    }
    cout << ans << endl;
    return 0;
}`
  },
  'P5734': {
    points: ['string', 'substr'],
    idea: '用 std::string 模拟文档。操作 1 直接拼接；操作 2 取从下标 a 开始长度 b 的子串；操作 3 在 a 前插入，拆成前缀 + str + 后缀；操作 4 用 find 查找子串，失败输出 -1。每次字符串操作后输出当前文档。',
    code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    int q;
    cin >> q;
    string doc;
    cin >> doc;
    for (int i = 0; i < q; i++) {
        int op;
        cin >> op;
        if (op == 1) {
            string str;
            cin >> str;
            doc += str;
            cout << doc << endl;
        } else if (op == 2) {
            int a, b;
            cin >> a >> b;
            doc = doc.substr(a, b);
            cout << doc << endl;
        } else if (op == 3) {
            int a;
            string str;
            cin >> a >> str;
            doc = doc.substr(0, a) + str + doc.substr(a);
            cout << doc << endl;
        } else {
            string str;
            cin >> str;
            size_t pos = doc.find(str);
            if (pos == string::npos) cout << -1 << endl;
            else cout << (int)pos << endl;
        }
    }
    return 0;
}`
  },
  'P1308': {
    points: ['case', 'count', 'string'],
    idea: '把单词和文章都转成小写，实现不区分大小写匹配。枚举文章中的每个起点 i，只有前一个字符是空格（或 i 为 0）且后一个字符是空格（或到末尾）时，才说明是完全独立的单词。统计次数并记录第一次出现的位置，注意位置包含空格。',
    code: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string word, art;
    getline(cin, word);
    getline(cin, art);
    while (!word.empty() && (word.back() == '\\r' || word.back() == '\\n')) word.pop_back();
    while (!art.empty() && (art.back() == '\\r' || art.back() == '\\n')) art.pop_back();
    for (char &c : word) c = tolower((unsigned char)c);
    for (char &c : art) c = tolower((unsigned char)c);

    int n = (int)art.size(), len = (int)word.size();
    int cnt = 0, first = -1;
    for (int i = 0; i + len <= n; i++) {
        if (i > 0 && art[i - 1] != ' ') continue;
        if (art.compare(i, len, word) != 0) continue;
        if (i + len < n && art[i + len] != ' ') continue;
        cnt++;
        if (first == -1) first = i;
        i += len - 1;
    }
    if (cnt == 0) cout << -1 << endl;
    else cout << cnt << ' ' << first << endl;
    return 0;
}`
  },
  'P1765': {
    points: ['char', 'count'],
    idea: '预先列出每个小写字母需要按的次数：abc、def、ghi、jkl、mno 各 1~3 次，pqrs 和 wxyz 分别有 4 个字母。空格按 0 键一次，算 1 次。把整行读入后逐字符累加即可。',
    code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    int need[26] = {1,2,3,1,2,3,1,2,3,1,2,3,1,2,3,1,2,3,4,1,2,3,1,2,3,4};
    string s;
    getline(cin, s);
    int ans = 0;
    for (char c : s) {
        if (c == ' ') ans += 1;
        else if (c >= 'a' && c <= 'z') ans += need[c - 'a'];
    }
    cout << ans << endl;
    return 0;
}`
  },
  'P3741': {
    points: ['string', 'count'],
    idea: '最多只能改一个字符，而字符串长度最多 100，可以枚举每个位置改成的字符（V 或 K），重新统计 VK 出现次数取最大值。统计时从左到右贪心，遇到 VK 就计数并跳过两个字符，避免重叠。',
    code: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int countVK(const string &t) {
    int c = 0;
    for (int i = 0; i + 1 < (int)t.size(); i++) {
        if (t[i] == 'V' && t[i + 1] == 'K') { c++; i++; }
    }
    return c;
}

int main() {
    int n;
    string s;
    cin >> n >> s;
    int ans = countVK(s);
    for (int i = 0; i < n; i++) {
        char old = s[i];
        for (char c : {'V', 'K'}) {
            if (c == old) continue;
            s[i] = c;
            ans = max(ans, countVK(s));
        }
        s[i] = old;
    }
    cout << ans << endl;
    return 0;
}`
  },
  'P1321': {
    points: ['string', 'count'],
    idea: '每个单词至少有一个字符没被覆盖。于是对每个可能的起始位置 i，只要 boy 对应的三个位置中任意一个匹配 b/o/y，就说明这里贴过一个 boy；girl 同理检查 g/i/r/l。分别累加即为答案，重叠情况会被正确计入。',
    code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string s;
    cin >> s;
    int n = (int)s.size();
    int boy = 0, girl = 0;
    for (int i = 0; i < n; i++) {
        if (i + 2 < n && (s[i] == 'b' || s[i + 1] == 'o' || s[i + 2] == 'y')) boy++;
        if (i + 3 < n && (s[i] == 'g' || s[i + 1] == 'i' || s[i + 2] == 'r' || s[i + 3] == 'l')) girl++;
    }
    cout << boy << endl << girl << endl;
    return 0;
}`
  },
  'P1553': {
    points: ['string', 'parse'],
    idea: '先判断字符串含小数点、斜杠还是百分号，再分别处理各部分。整数部分反转后去掉前导零（至少保留一位），小数部分反转后去掉末尾多余的零。分数把分子分母分别反转，百分数只反转数字部分并保留百分号。',
    code: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

string revInt(string s) {
    reverse(s.begin(), s.end());
    int i = 0;
    while (i + 1 < (int)s.size() && s[i] == '0') i++;
    return s.substr(i);
}

string revFrac(string s) {
    reverse(s.begin(), s.end());
    while ((int)s.size() > 1 && s.back() == '0') s.pop_back();
    if (s.empty()) return "0";
    return s;
}

int main() {
    string s;
    cin >> s;
    size_t p;
    if ((p = s.find('.')) != string::npos) {
        cout << revInt(s.substr(0, p)) << "." << revFrac(s.substr(p + 1)) << endl;
    } else if ((p = s.find('/')) != string::npos) {
        cout << revInt(s.substr(0, p)) << "/" << revInt(s.substr(p + 1)) << endl;
    } else if ((p = s.find('%')) != string::npos) {
        cout << revInt(s.substr(0, p)) << "%" << endl;
    } else {
        cout << revInt(s) << endl;
    }
    return 0;
}`
  },
  'P1603': {
    points: ['parse', 'string', 'count'],
    idea: '把句子按非字母字符切分成单词，转小写后查表得到数字（注意 a、another、first 记为 1，both、second 记为 2，third 记为 3）。每个数字平方后对 100 取模，格式化为两位数，排序后拼接即为最小密码。最后去掉结果的前导零，没有数字则输出 0。',
    code: `#include <iostream>
#include <string>
#include <vector>
#include <map>
#include <algorithm>
#include <cctype>
#include <cstdio>
using namespace std;

int main() {
    map<string, int> mp = {
        {"zero",0},{"one",1},{"two",2},{"three",3},{"four",4},{"five",5},
        {"six",6},{"seven",7},{"eight",8},{"nine",9},{"ten",10},
        {"eleven",11},{"twelve",12},{"thirteen",13},{"fourteen",14},
        {"fifteen",15},{"sixteen",16},{"seventeen",17},{"eighteen",18},
        {"nineteen",19},{"twenty",20},{"a",1},{"both",2},{"another",1},
        {"first",1},{"second",2},{"third",3}
    };
    string line;
    getline(cin, line);
    vector<int> nums;
    string tok;
    for (char ch : line) {
        if (isalpha((unsigned char)ch)) tok += (char)tolower((unsigned char)ch);
        else if (!tok.empty()) {
            if (mp.count(tok)) nums.push_back(mp[tok]);
            tok.clear();
        }
    }
    if (!tok.empty() && mp.count(tok)) nums.push_back(mp[tok]);

    if (nums.empty()) { cout << 0 << endl; return 0; }

    vector<string> blocks;
    for (int x : nums) {
        char buf[4];
        sprintf(buf, "%02d", (x * x) % 100);
        blocks.push_back(buf);
    }
    sort(blocks.begin(), blocks.end());
    string res;
    for (const string &b : blocks) res += b;
    int pos = 0;
    while (pos + 1 < (int)res.size() && res[pos] == '0') pos++;
    cout << res.substr(pos) << endl;
    return 0;
}`
  },
  'P1200': {
    points: ['string', 'char'],
    idea: '把每个字母按 A 计 1、Z 计 26 换算成数字，依次相乘并随时对 47 取模，避免整数过大。彗星名和小组名分别算出余数，相等输出 GO，否则输出 STAY。',
    code: `#include <iostream>
#include <string>
using namespace std;

int calc(const string &s) {
    int r = 1;
    for (char c : s) r = r * (c - 'A' + 1) % 47;
    return r;
}

int main() {
    string comet, group;
    cin >> comet >> group;
    if (calc(comet) == calc(group)) cout << "GO" << endl;
    else cout << "STAY" << endl;
    return 0;
}`
  },
  'P1597': {
    points: ['parse', 'string', 'char'],
    idea: '语句都是 变量:=变量或数字; 的固定格式，可以用一个数组存 a、b、c 的值。逐条扫描：第 1 个字符是目标变量，第 4 个字符是右值，若是数字取数值，否则取对应变量的当前值。按顺序赋值后输出三个变量的值。',
    code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string s;
    cin >> s;
    int v[3] = {0, 0, 0};
    int i = 0;
    while (i < (int)s.size()) {
        int x = s[i] - 'a';
        char c = s[i + 3];
        int y;
        if (c >= '0' && c <= '9') y = c - '0';
        else y = v[c - 'a'];
        v[x] = y;
        i += 5;
        if (i < (int)s.size() && s[i] == ';') i++;
    }
    cout << v[0] << ' ' << v[1] << ' ' << v[2] << endl;
    return 0;
}`
  },
  'P1598': {
    points: ['count', 'char', 'string'],
    idea: '用 getline 读四行，统计 26 个大写字母的出现次数，得到最大高度 mx。从高度 mx 逐行往下画：只输出到该行最右侧还有星号的列，列间用一个空格分隔，避免行末多余空格。最后一行输出 A 到 Z。',
    code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    int cnt[26] = {0};
    for (int i = 0; i < 4; i++) {
        string line;
        getline(cin, line);
        for (char c : line) {
            if (c >= 'A' && c <= 'Z') cnt[c - 'A']++;
        }
    }
    int mx = 0;
    for (int i = 0; i < 26; i++) if (cnt[i] > mx) mx = cnt[i];

    for (int h = mx; h >= 1; h--) {
        int last = -1;
        for (int i = 25; i >= 0; i--) {
            if (cnt[i] >= h) { last = i; break; }
        }
        for (int i = 0; i <= last; i++) {
            cout << (cnt[i] >= h ? '*' : ' ');
            if (i < last) cout << ' ';
        }
        cout << endl;
    }
    for (int i = 0; i < 26; i++) {
        cout << (char)('A' + i);
        if (i < 25) cout << ' ';
    }
    cout << endl;
    return 0;
}`
  }
});
