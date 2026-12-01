#include <iostream>
#include <string>
using namespace std;

int main()
{
    string s = "Smok";
    s += "i";
    cout << s.length() << " " << s[0] << s[s.length() - 1] << endl;
    return 0;
}
