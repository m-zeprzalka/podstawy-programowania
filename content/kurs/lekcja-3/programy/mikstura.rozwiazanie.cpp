#include <iostream>
using namespace std;

int main()
{
    int zycie;
    cout << "Ile masz życia? ";
    cin >> zycie;

    if (zycie < 30)
    {
        cout << "Pijesz miksturę!" << endl;
        zycie += 50;
    }

    cout << "Życie: " << zycie << endl;
    return 0;
}
