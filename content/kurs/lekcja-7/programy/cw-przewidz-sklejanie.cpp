#include <iostream>
#include <string>
using namespace std;

int main()
{
    string s = "Mag";
    s = s + s;
    cout << s << " " << s.length() << " " << s[4] << endl;
    return 0;
}
