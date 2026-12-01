#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main()
{
    string s = "Kodowanie";
    cout << s.length() << " " << s[2] << " " << (char)toupper(s[4]) << endl;
    return 0;
}
