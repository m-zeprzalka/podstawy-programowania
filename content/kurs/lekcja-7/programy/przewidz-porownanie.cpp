#include <iostream>
#include <string>
using namespace std;

int main()
{
    string a = "Smok";
    string b = "smok";
    string c = "Smoczek";
    cout << (a == b) << " " << (a < c) << " " << (c < "T") << endl;
    return 0;
}
