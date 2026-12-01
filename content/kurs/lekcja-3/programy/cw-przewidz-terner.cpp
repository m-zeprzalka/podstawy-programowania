#include <iostream>
using namespace std;

int main()
{
    int zloto = 120;
    bool maMape = false;
    cout << (zloto >= 100 ? "Pełna sakiewka" : "Pusta sakiewka") << endl;
    cout << (maMape || zloto > 200 ? "Wyprawa" : "Zostajesz") << endl;
    return 0;
}
