#include <iostream>
using namespace std;

int main()
{
    int pole;
    cout << "Na które pole stawiasz stopę? ";
    cin >> pole;

    // x ∈ (-∞, 5) ∪ <7, +∞): albo przed dziurą, albo za nią
    if (pole < 5 || pole >= 7)
    {
        cout << "Stoisz na moście." << endl;
    }
    else
    {
        cout << "Spadasz w przepaść!" << endl;
    }
    return 0;
}
